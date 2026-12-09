// Data contract between the assistant field and any form. The AI link comes in its own stage.
export type OrigemSugestao = "texto" | "documento" | "audio" | "historico" | "origem";
export interface CampoSugerido { campo: string; valor: unknown; origem: OrigemSugestao; confianca: "alta" | "media" | "baixa" }
export interface EntradaAssistente { texto: string; arquivo: File | null; tela: string; entidade?: { tipo: string; id: string } }
export interface PreenchimentoAssistente { campos: CampoSugerido[]; mensagem: string; perguntas?: string[] }

/** Applies suggestions, remembering what each field held before. */
export function aplicarPreenchimento<T extends Record<string, unknown>>(valores: T, p: PreenchimentoAssistente) {
  const anteriores: Record<string, unknown> = {};
  const novo: Record<string, unknown> = { ...valores };
  for (const c of p.campos) { anteriores[c.campo] = valores[c.campo]; novo[c.campo] = c.valor; }
  return { valores: novo as T, anteriores, sugeridos: new Set(p.campos.map((c) => c.campo)) };
}

/** Undo restores only fields the assistant filled and the person has not edited by hand since. */
export function desfazerPreenchimento<T extends Record<string, unknown>>(valores: T, anteriores: Record<string, unknown>, editadosAMao: Set<string>): T {
  const novo: Record<string, unknown> = { ...valores };
  for (const [campo, antes] of Object.entries(anteriores)) if (!editadosAMao.has(campo)) novo[campo] = antes;
  return novo as T;
}
