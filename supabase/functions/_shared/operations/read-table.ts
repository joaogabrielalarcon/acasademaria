import { defineOperation } from "./contracts.ts";
import { z } from "npm:zod@4.4.3";
import { supabaseForUser, requireAuth } from "./contracts.ts";
import {
  acessoRestrito,
  colunaCortada,
  cortarLinhas,
  tabelaBloqueadaParaCampo,
  MSG_FORA_DO_ACESSO,
} from "./validation.ts";
import { CASH_COLUMNS } from "./caixa.ts";

// Catalog price and supplier contact columns have no column grant; they come from
// caller-authorized functions that return nothing for roles outside the matrix.
const PROTEGIDAS: Record<string, { livres: string; cortadas: string[] }> = {
  insumos: { livres: "id,nome,categoria,unidade,ativo,created_at,fornecedor_id,ultima_compra,observacoes,updated_at,descricao_produto,volume_apresentacao,tipo_produto,fundido_em,is_base,base_ordem", cortadas: ["preco_unitario"] },
  plantas: { livres: "id,nome_popular,nome_cientifico,categoria_id,fornecedor_id,dap_cm,unidade,nota_qualidade,ultima_compra,midia,observacoes,ativo,created_at,updated_at,altura_m,altura_min_m,altura_max_m,embalagem,alerta_validacao,porte,fundido_em", cortadas: ["preco_unitario"] },
  fornecedores: { livres: "id,nome,cidade,estado,observacoes,status,created_at,updated_at,mercado,categoria_fornecedor,nome_alternativo,fundido_em", cortadas: ["cnpj", "telefone", "whatsapp", "email", "endereco"] },
  colaboradores: { livres: "id,nome,cargo,ativo,created_at,area,telefone,endereco,cidade,estado,cep,maquinas_ids,tamanho_camiseta,tamanho_calca,tamanho_calcado,observacoes,data_nascimento,cpf,area_id,foto_url,user_id,email,username,created_by,updated_by,sub_equipe,updated_at,possui_conducao,tipo_conducao,possui_cnh,tipo_cnh,tamanho_luva,tipo_vinculo,nota_coordenacao,nota_coordenacao_updated_by,nota_coordenacao_updated_at,data_admissao,cnh_validade", cortadas: ["pagar_pela_conta_id", "situacao_registro", "data_registro"] },
};

export const operation = defineOperation({
  name: "read_table",
  title: "Ler tabela",
  description:
    "Leitura genérica de qualquer tabela do schema public, respeitando as permissões (RLS) do usuário autenticado. Só retorna o que o usuário tem permissão para ver.",
  inputSchema: {
    tabela: z.string().trim().min(1).describe("Nome da tabela do schema public."),
    colunas: z
      .string()
      .trim()
      .optional()
      .describe("Lista de colunas separadas por vírgula (padrão '*')."),
    filtros: z
      .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))
      .optional()
      .describe("Objeto campo→valor para igualdade estrita."),
    ordenar_por: z
      .string()
      .trim()
      .optional()
      .describe("Coluna para ordenar. Prefixe com '-' para descendente (ex.: '-created_at')."),
    limite: z.number().int().min(1).max(100).optional().describe("Padrão 25, máximo 100."),
    offset: z.number().int().min(0).optional(),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ tabela, colunas, filtros, ordenar_por, limite, offset }, ctx) => {
    const unauth = await requireAuth(ctx);
    if (unauth) return unauth;

    const supabase = supabaseForUser(ctx);

    // Validate table name against the actual public schema list (no string interpolation).
    const { data: tabelas, error: eList } = await supabase.rpc("mcp_list_public_tables");
    if (eList) return { content: [{ type: "text", text: eList.message }], isError: true };
    const nomes = new Set(
      (tabelas as Array<{ tabela: string }> | null)?.map((t) => t.tabela) ?? [],
    );
    if (!nomes.has(tabela)) {
      return {
        content: [{ type: "text", text: `Tabela "${tabela}" não existe no schema public.` }],
        isError: true,
      };
    }

    // Corte por cargo: feito no servidor, antes de qualquer consulta.
    const restrito = await acessoRestrito(supabase, ctx.getUserId());
    if (restrito && tabelaBloqueadaParaCampo(tabela)) {
      return { content: [{ type: "text", text: MSG_FORA_DO_ACESSO }], isError: true };
    }
    if (restrito) {
      // Também não deixa filtrar/ordenar por coluna cortada (evita adivinhar o valor).
      const usadas = [
        ...Object.keys(filtros ?? {}),
        ...(ordenar_por ? [ordenar_por.replace(/^-/, "")] : []),
      ];
      if (usadas.some((c) => colunaCortada(tabela, c))) {
        return { content: [{ type: "text", text: MSG_FORA_DO_ACESSO }], isError: true };
      }
    }

    const lim = Math.min(limite ?? 25, 100);
    const off = offset ?? 0;

    // Stock money columns have no column grant: never ask for them directly.
    const ehEstoque = tabela === "estoque_movimentacoes";
    const financialDefault = tabela==="financeiro_movimentacoes"?CASH_COLUMNS:tabela==="financeiro_contas"?"id,nome,banco,agencia,numero,titular,empresa,ativo,ordem":tabela==="financeiro_categorias"?"id,nome,tipo,grupo,entra_no_resultado,ativo,ordem":tabela==="financeiro_parcelas"?"id,projeto_id,cliente_id,numero_parcela,valor,data_vencimento,status,data_pagamento,valor_recebido,movimentacao_id":"*";
    let colunasPedidas = colunas ?? (ehEstoque ? COLUNAS_ESTOQUE_LIVRES : financialDefault);
    const protegida = PROTEGIDAS[tabela];
    if (protegida) {
      if (ordenar_por && protegida.cortadas.includes(ordenar_por.replace(/^-/, ""))) {
        return { content: [{ type: "text", text: MSG_FORA_DO_ACESSO }], isError: true };
      }
      if (Object.keys(filtros ?? {}).some((c) => protegida.cortadas.includes(c))) {
        return { content: [{ type: "text", text: MSG_FORA_DO_ACESSO }], isError: true };
      }
      const lista = colunas ? colunas.split(",").map((c) => c.trim()).filter(Boolean) : ["*"];
      const livres = lista.includes("*") ? protegida.livres.split(",") : lista.filter((c) => !protegida.cortadas.includes(c));
      if (!livres.includes("id")) livres.unshift("id");
      colunasPedidas = livres.join(",");
    }
    if (ehEstoque && colunas) {
      const lista = colunas.split(",").map((c) => c.trim()).filter(Boolean);
      const livres = lista.filter((c) => !COLUNAS_ESTOQUE_VALOR.includes(c));
      if (!livres.includes("id")) livres.unshift("id");
      colunasPedidas = livres.join(",");
    }
    if (ehEstoque && ordenar_por && COLUNAS_ESTOQUE_VALOR.includes(ordenar_por.replace(/^-/, ""))) {
      return { content: [{ type: "text", text: MSG_FORA_DO_ACESSO }], isError: true };
    }

    let q = supabase.from(tabela).select(colunasPedidas).range(off, off + lim - 1);

    if (filtros && typeof filtros === "object") {
      for (const [k, v] of Object.entries(filtros)) {
        q = v === null ? q.is(k, null) : q.eq(k, v as string | number | boolean);
      }
    }
    if (ordenar_por) {
      const desc = ordenar_por.startsWith("-");
      const col = desc ? ordenar_por.slice(1) : ordenar_por;
      q = q.order(col, { ascending: !desc });
    }

    const { data, error } = await q;
    if (error) {
      const msg = /permission denied|row-level security/i.test(error.message)
        ? `Acesso negado à tabela "${tabela}" para o usuário atual (RLS).`
        : error.message;
      return { content: [{ type: "text", text: msg }], isError: true };
    }

    let base = (data ?? []) as unknown as Record<string, unknown>[];

    // Management gets stock values through the role-checked function.
    if (ehEstoque && !restrito && base.length) {
      const { data: v } = await supabase.rpc("estoque_valores", {
        _ids: base.map((r) => r.id as string),
      });
      const mapa = new Map(
        ((v ?? []) as Array<{ id: string; preco_unitario: number | null; valor_total: number | null }>).map(
          (x) => [x.id, x],
        ),
      );
      base = base.map((r) => {
        const x = mapa.get(r.id as string);
        return { ...r, preco_unitario: x?.preco_unitario ?? null, valor_total: x?.valor_total ?? null };
      });
    }

    if (protegida && base.length) {
      const ids = base.map((r) => r.id as string);
      const { data: extra } = tabela === "fornecedores"
        ? await supabase.rpc("fornecedor_contatos", { p_ids: ids })
        : await supabase.rpc("catalogo_precos", { p_tipo: tabela === "insumos" ? "insumo" : "planta", p_ids: ids });
      const mapa = new Map(((extra ?? []) as Array<Record<string, unknown>>).map((x) => [x.id as string, x]));
      if (mapa.size) base = base.map((r) => ({ ...r, ...(mapa.get(r.id as string) ?? {}) }));
    }

    const linhas = restrito ? cortarLinhas(tabela, base) : base;

    return {
      content: [{ type: "text", text: JSON.stringify(linhas, null, 2) }],
      structuredContent: { tabela, count: linhas.length, linhas },
    };
  },
});

const COLUNAS_ESTOQUE_VALOR = ["preco_unitario", "valor_total"];
const COLUNAS_ESTOQUE_LIVRES =
  "id, item_id, item_tipo, tipo_movimento, quantidade, fornecedor_id, origem, referencia_id, observacoes, registrado_por_nome, created_at";
