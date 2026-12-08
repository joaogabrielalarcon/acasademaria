import { z } from "npm:zod@4.4.3";
import { defineOperation, requireAuth, failure, jsonValue, type OperationContext } from "./contracts.ts";

export const CASH_COLUMNS = "id,tipo,descricao,valor,status,data_movimentacao,data_vencimento,data_pagamento,conta_id,categoria_id,projeto_id,cliente_id,colaborador_id,fornecedor_id,area_id,parcela_id,forma_pagamento,documento,comprovante_path,transferencia_id,recorrencia_id,origem,id_externo,revisar,observacoes,conta:financeiro_contas(nome),categoria_dados:financeiro_categorias(nome,grupo),projeto:projetos(titulo),cliente:clientes(nome),colaborador:colaboradores(nome),fornecedor:fornecedores(nome),area:areas(nome)";
export const CASH_FIELDS = ["tipo","descricao","valor","status","data_movimentacao","data_vencimento","data_pagamento","conta_id","categoria_id","projeto_id","cliente_id","colaborador_id","area_id","parcela_id","fornecedor_id","estoque_movimentacao_id","forma_pagamento","documento","comprovante_path","transferencia_id","recorrencia_id","origem","id_externo","revisar","observacoes","conta_destino_id","meses","escopo","novo_vencimento_restante"];

export async function runCash(context: OperationContext, action: string, input: Record<string, unknown>, ids: string[] = [], reason?: string, confirmed = false) {
  const denial = await requireAuth(context); if (denial) return denial;
  if (!context.confirmed && !confirmed) return failure("Revise os dados e obtenha confirmação humana explícita antes de gravar dinheiro.");
  const response = await context.db.rpc("financeiro_operar", { p_acao: action, p_dados: input, p_ids: ids, p_motivo: reason ?? null, p_confirmado: true });
  if (response.error) return failure(response.error.message);
  const result = { registros: jsonValue(response.data) };
  return { content: [{ type: "text" as const, text: JSON.stringify(result) }], structuredContent: result };
}

export const writeOperation = defineOperation({
  name: "operar_caixa", title: "Operar Caixa",
  description: "Cria, edita, baixa (inclusive parcial), cancela, transfere entre contas ou gera recorrência. Dinheiro exige prévia e confirmação explícita da pessoa; nunca confirme pelo usuário. Só os quatro papéis financeiros. Para baixas use ids e dados com conta_id,data_pagamento,valor opcional; em pagamento parcial, novo_vencimento_restante define o vencimento do saldo previsto e usa o original por padrão; transferência usa conta_id,conta_destino_id,valor e datas.",
  inputSchema: { acao: z.enum(["salvar","baixar","cancelar","transferencia","recorrencia"]), dados: z.record(z.string(),z.unknown()), ids: z.array(z.string().uuid()).optional(), motivo: z.string().optional(), confirmado: z.boolean().optional() },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  handler: ({ acao,dados,ids,motivo,confirmado },context) => runCash(context,acao,dados,ids,motivo,confirmado),
});

export const panelOperation = defineOperation({
  name: "painel_caixa", title: "Painel do Caixa",
  description: "Lista previstos a pagar e receber vencidos, hoje, próximos N dias e a revisar. Nunca retorna saldos ou somas para administrativo; totais são exclusivos de admin/diretor. Paginação por seção.",
  inputSchema: { dias: z.number().int().min(1).max(366).optional(), limite: z.number().int().min(1).max(100).optional(), offset: z.number().int().min(0).optional() },
  annotations: { readOnlyHint: true,idempotentHint: true,openWorldHint: false },
  handler: async ({ dias,limite,offset },context) => {
    const denial=await requireAuth(context); if(denial)return denial;
    const access=await context.db.rpc("fin1_authorized",{p_totals:false}); if(access.error||!access.data)return failure("Sem acesso ao financeiro.");
    const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"}).format(new Date());
    const end=new Date(`${today}T12:00:00Z`);end.setUTCDate(end.getUTCDate()+(dias??30)); const horizon=end.toISOString().slice(0,10);
    const from=offset??0, size=limite??30;
    const requests=[
      context.db.from("financeiro_movimentacoes").select(CASH_COLUMNS).eq("status","previsto").lt("data_vencimento",today).order("data_vencimento").order("id").range(from,from+size-1),
      context.db.from("financeiro_movimentacoes").select(CASH_COLUMNS).eq("status","previsto").eq("data_vencimento",today).order("id").range(from,from+size-1),
      context.db.from("financeiro_movimentacoes").select(CASH_COLUMNS).eq("status","previsto").gt("data_vencimento",today).lte("data_vencimento",horizon).order("data_vencimento").order("id").range(from,from+size-1),
      context.db.from("financeiro_movimentacoes").select(CASH_COLUMNS).eq("revisar",true).neq("status","cancelado").order("created_at").order("id").range(from,from+size-1),
    ];
    const responses=await Promise.all(requests);const error=responses.find((r)=>r.error)?.error;if(error)return failure(error.message);
    const output:Record<string,unknown>={vencidos:responses[0]?.data,hoje:responses[1]?.data,proximos:responses[2]?.data,a_revisar:responses[3]?.data,offset:from,limite:size};
    const totals=await context.db.rpc("fin1_authorized",{p_totals:true});
    if(totals.data){const balances=await context.db.rpc("financeiro_saldos",{p_data:horizon});if(balances.error)return failure(balances.error.message);output.saldos=balances.data;}
    const result=jsonValue(output);return {content:[{type:"text" as const,text:JSON.stringify(result)}],structuredContent:output};
  },
});
// Caixa V2: same server functions the screen uses, so the connector and Mafe follow identical role rules.
// Payment keys are never exposed here: copying a payment destination is a screen-only action.
type RpcCall = { fn: string; args: Record<string, unknown> };

function v2Read(consulta: string, input: Record<string, unknown>): RpcCall {
  switch (consulta) {
    case "lista": return { fn: "caixa_lista", args: { p_aba: input.aba ?? "pagar", p_filtros: input.filtros ?? {}, p_cursor: input.cursor ?? null, p_limite: 50 } };
    case "detalhe": return { fn: "caixa_detalhe", args: { p_id: input.id } };
    case "catalogos": return { fn: "caixa_catalogos", args: {} };
    case "sugestoes": return { fn: "caixa_sugestoes", args: { p: input } };
    case "pendencias": return { fn: "caixa_pendencias", args: {} };
    case "resumo": return { fn: "caixa_resumo", args: { p_mes: input.mes ?? null } };
    case "base_folha": return { fn: "caixa_base_folha", args: { p_mes: input.mes ?? null } };
    default: return { fn: "caixa_parecidos", args: { p_tipo: input.tipo, p_nome: input.nome } };
  }
}

function stripPaymentKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripPaymentKeys);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (["final", "chave_pix", "agencia", "conta", "documento_titular", "codigo_barras", "destino_pagamento_snapshot"].includes(k)) continue;
      out[k] = stripPaymentKeys(v);
    }
    return out;
  }
  return value;
}

export const readV2Operation = defineOperation({
  name: "consultar_caixa", title: "Consultar Caixa",
  description: "Consultas do Caixa V2: lista (aba pagar|receber|extrato, filtros, cursor; 50 por página; somas só para admin/diretor), detalhe, catalogos, sugestoes, pendencias (só admin/diretor), resumo (mes; contagens e itens para os papéis do Caixa, somas, saldos e resultado só admin/diretor), base_folha (mes; salários do mês anterior por colaborador) e parecidos (tipo fornecedor|cliente|projeto, nome). Nunca devolve chave Pix, conta ou linha digitável.",
  inputSchema: { consulta: z.enum(["lista","detalhe","catalogos","sugestoes","pendencias","resumo","base_folha","parecidos"]), dados: z.record(z.string(), z.unknown()).optional() },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ consulta, dados }, context) => {
    const denial = await requireAuth(context); if (denial) return denial;
    const call = v2Read(consulta, dados ?? {});
    const response = await context.db.rpc(call.fn, call.args);
    if (response.error) return failure(response.error.message);
    const result = jsonValue({ resultado: stripPaymentKeys(response.data) });
    return { content: [{ type: "text" as const, text: JSON.stringify(result) }], structuredContent: result };
  },
});

export const writeV2Operation = defineOperation({
  name: "operar_caixa_v2", title: "Operar Caixa V2",
  description: "Lançar vários (lote), parcelar (divide o total, centavos na última), repetir todo mês até uma data, criar fornecedor, cliente ou projeto sem sair, aprovar ou mesclar categoria confirmar ou recusar dado de pagamento (só admin/diretor, recusa com motivo) e desfazer baixa (ids e motivo obrigatório; admin, diretor e administrativo). Sem confirmado devolve a prévia (duplicados desmarcados, parecidos); gravar exige confirmação explícita da pessoa, nunca confirme por ela.",
  inputSchema: {
    acao: z.enum(["lote","parcelar","repetir","criar","decidir_categoria","confirmar_dado","recusar_dado","desfazer_baixa"]),
    dados: z.record(z.string(), z.unknown()),
    confirmado: z.boolean().optional(),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  handler: async ({ acao, dados, confirmado }, context) => {
    const denial = await requireAuth(context); if (denial) return denial;
    const ok = Boolean(context.confirmed || confirmado);
    if (!ok && ["decidir_categoria","confirmar_dado","recusar_dado","desfazer_baixa"].includes(acao)) return failure("Mostre a decisão e obtenha confirmação humana explícita antes de gravar.");
    const call: RpcCall =
      acao === "lote" ? { fn: "caixa_lote", args: { p_linhas: dados.linhas ?? [], p_confirmado: ok } }
      : acao === "parcelar" ? { fn: "caixa_parcelar", args: { p_dados: dados.lancamento ?? {}, p_modo: "parcelar", p_vezes: dados.vezes ?? null, p_ate: null, p_confirmado: ok } }
      : acao === "repetir" ? { fn: "caixa_parcelar", args: { p_dados: dados.lancamento ?? {}, p_modo: "repetir", p_vezes: null, p_ate: dados.ate ?? null, p_confirmado: ok } }
      : acao === "criar" ? { fn: "caixa_criar", args: { p_tipo: dados.tipo, p_dados: dados.dados ?? {}, p_confirmado: ok } }
      : acao === "decidir_categoria" ? { fn: "financeiro_categoria_decidir", args: { p_id: dados.id, p_acao: dados.decisao, p_destino: dados.destino_id ?? null } }
      : acao === "recusar_dado" ? { fn: "caixa_recusar_dado", args: { p_id: dados.id, p_motivo: dados.motivo ?? null } }
      : acao === "desfazer_baixa" ? { fn: "financeiro_operar", args: { p_acao: "desfazer_baixa", p_dados: {}, p_ids: dados.ids ?? [], p_motivo: dados.motivo ?? null, p_confirmado: ok } }
      : { fn: "caixa_confirmar_dado", args: { p_id: dados.id } };
    const response = await context.db.rpc(call.fn, call.args);
    if (response.error) return failure(response.error.message);
    const result = jsonValue({ confirmado: ok, resultado: stripPaymentKeys(response.data) });
    return { content: [{ type: "text" as const, text: JSON.stringify(result) }], structuredContent: result };
  },
});
