import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export type CaixaAba = "pagar" | "receber" | "extrato";
export type CaixaGrupo = "vencidos" | "hoje" | "proximos_7" | "depois" | "realizados" | "cancelados";
export type CaixaCopiar = "pix" | "conta" | "boleto" | "sem_dado" | "aguardando";

export interface CaixaLinha {
  id: string; tipo: "entrada" | "saida"; status: string; grupo: CaixaGrupo;
  data_vencimento: string | null; data_pagamento: string | null; descricao: string; valor: number; revisar: boolean;
  forma_pagamento: string | null; parcela_numero: number | null; parcela_total: number | null; recorrencia_id: string | null;
  favorecido: string | null; centro_custo: string | null; centro_tipo: "projeto" | "area" | null; conta: string | null;
  tem_observacao: boolean; observacoes: string | null; tem_anexo: boolean; copiar: CaixaCopiar;
  dia?: string | null; centro_cliente?: string | null; conta_id?: string | null;
}
export interface CaixaGrupoResumo { grupo: CaixaGrupo; contagem: number; soma: number | null }
export interface CaixaCursor { g: number; k: string; id: string }
export type CaixaOrdemCampo = "data" | "favorecido" | "centro" | "conta" | "valor";
export interface CaixaOrdem { campo: CaixaOrdemCampo; dir: "asc" | "desc" }
export interface CaixaSaldoDia { id: string; nome: string; saldo: number }
export interface CaixaPagina { linhas: CaixaLinha[]; grupos: CaixaGrupoResumo[]; cursor: CaixaCursor | null; totais_visiveis: boolean; saldos_dia?: Record<string, CaixaSaldoDia[]> | null }
export type CaixaCriterioData = "pagamento" | "vencimento" | "competencia";
export interface CaixaFiltros {
  mes?: string; busca?: string; conta_id?: string; categoria_id?: string; area_id?: string; projeto_id?: string; revisar?: boolean;
  sem_conta?: boolean; sem_dado?: boolean; criterio_data?: CaixaCriterioData; incluir_cancelados?: boolean; ordem?: CaixaOrdem;
}

export interface CaixaConta { id: string; nome: string; empresa: string | null; banco: string | null; ativo: boolean }
export interface CaixaCatalogos {
  contas: CaixaConta[];
  categorias: Array<{ id: string; nome: string; tipo: string; grupo: string | null; status: string }>;
  areas: Array<{ id: string; nome: string }>;
  projetos: Array<{ id: string; titulo: string; tipo: string | null; cliente_id: string | null; cliente: string | null }>;
}
export interface CaixaHistorico { quando: string; quem: string | null; acao: string; antes: Json; depois: Json; motivo: string | null }
export interface CaixaDetalhe {
  lancamento: Record<string, Json>;
  dado_pagamento: { id: string; tipo: string; tipo_chave: string | null; apelido: string | null; banco: string | null; titular: string | null; confirmado: boolean; final: string } | null;
  documentos: { documento_path: string | null; comprovante_path: string | null; numero_documento: string | null; tem_codigo_barras: boolean };
  historico: CaixaHistorico[];
}

export async function caixaLista(aba: CaixaAba, filtros: CaixaFiltros, cursor: CaixaCursor | null): Promise<CaixaPagina> {
  const { data, error } = await supabase.rpc("caixa_lista", { p_aba: aba, p_filtros: filtros as unknown as Json, p_cursor: (cursor ?? null) as unknown as Json, p_limite: 50 });
  if (error) throw error;
  return data as unknown as CaixaPagina;
}
export async function caixaDetalhe(id: string): Promise<CaixaDetalhe | null> {
  const { data, error } = await supabase.rpc("caixa_detalhe", { p_id: id });
  if (error) throw error;
  return data as unknown as CaixaDetalhe | null;
}
export async function caixaCatalogos(): Promise<CaixaCatalogos> {
  const { data, error } = await supabase.rpc("caixa_catalogos");
  if (error) throw error;
  return (data as unknown as CaixaCatalogos | null) ?? { contas: [], categorias: [], areas: [], projetos: [] };
}
export async function caixaCopiarPagamento(id: string): Promise<{ status: "ok" | "sem_dado" | "aguardando"; tipo?: string; texto?: string }> {
  const { data, error } = await supabase.rpc("caixa_copiar_pagamento", { p_id: id });
  if (error) throw error;
  return data as unknown as { status: "ok" | "sem_dado" | "aguardando"; tipo?: string; texto?: string };
}

/** Same change written twice in legacy rows (status trigger + row trigger): keep one per moment. */
export function historicoUnico(items: CaixaHistorico[]): CaixaHistorico[] {
  const rowChanges = items.filter((h) => h.acao !== "status");
  return items.filter((h) => {
    if (h.acao !== "status") return true;
    const t = new Date(h.quando).getTime();
    return !rowChanges.some((r) => Math.abs(new Date(r.quando).getTime() - t) < 5000);
  });
}

export interface CaixaResumoItem { id: string; grupo: CaixaGrupo; data_vencimento: string; descricao: string; valor: number; revisar: boolean; favorecido: string | null; centro_custo: string | null }
export interface CaixaResumoFila { vencidos: number; hoje: number; proximos_7: number; somas: Partial<Record<CaixaGrupo, number>> | null; exige: CaixaResumoItem[] }
export interface CaixaResumo {
  mes: string; totais_visiveis: boolean;
  filas: { pagar: CaixaResumoFila; receber: CaixaResumoFila };
  pendencias: { a_revisar: number; sem_conta: number; favorecido_sem_dado: number };
  realizados_mes: number;
  saldo_por_empresa: Array<{ empresa: string; saldo: number; contas: Array<{ id: string; nome: string; saldo: number }> }> | null;
  previsto_fim_mes: number | null; saldo_inicio_mes: number | null; saldo_hoje: number | null;
  entradas_mes: number | null; saidas_mes: number | null; resultado_competencia: number | null;
  competencia: { entradas: number; saidas: number; resultado_anterior: number } | null;
  por_empresa: Array<{ nome: string; entradas: number; saidas: number }> | null;
  por_projeto: Array<{ id: string; nome: string; cliente: string | null; entradas: number; saidas: number }> | null;
  por_categoria: Array<{ id: string; nome: string; tipo: "entrada" | "saida"; valor: number }> | null;
  atrasos: Record<"pagar" | "receber", { contagem: number; soma: number; mais_antigo: string | null }> | null;
  aprovacoes: { dados_pagamento: number; categorias: number } | null;
}
export async function caixaResumo(mes: string): Promise<CaixaResumo | null> {
  const { data, error } = await supabase.rpc("caixa_resumo", { p_mes: mes });
  if (error) throw error;
  return data as unknown as CaixaResumo | null;
}
/** Receiving account data, fetched only when "Copiar cobrança" is clicked. */
export async function caixaContaRecebimento(id: string): Promise<{ nome: string; chave_pix: string | null; banco: string | null }> {
  const { data, error } = await supabase.from("financeiro_contas").select("nome, chave_pix, banco").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Conta de recebimento não encontrada.");
  return data as { nome: string; chave_pix: string | null; banco: string | null };
}
