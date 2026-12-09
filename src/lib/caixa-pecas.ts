// Pure rules behind the reusable Caixa pieces (no React, no network).
import { brl, dataBR, diasAte } from "./caixa-format";

export type EstadoPrazo = "vencido" | "hoje" | "futuro";
export function estadoPrazo(iso: string, hoje: string): EstadoPrazo {
  const d = diasAte(iso, hoje);
  return d < 0 ? "vencido" : d === 0 ? "hoje" : "futuro";
}

export type EstadoCopiar = "pix" | "conta" | "boleto" | "aguardando" | "sem_dado" | "ler_boleto";
export interface RotuloCopiar { rotulo: string; copia: boolean; acao: "copiar" | "confirmar" | "cadastrar" | "ler_boleto" | "nenhuma"; toast: string | null }
export function rotuloCopiar(estado: EstadoCopiar, podeConfirmar: boolean, cobranca = false): RotuloCopiar {
  if (cobranca) return { rotulo: "Copiar cobrança", copia: true, acao: "copiar", toast: "Cobrança copiada · Cole no WhatsApp do cliente" };
  switch (estado) {
    case "pix": return { rotulo: "Pix", copia: true, acao: "copiar", toast: "Dados copiados" };
    case "conta": return { rotulo: "Conta", copia: true, acao: "copiar", toast: "Dados copiados" };
    case "boleto": return { rotulo: "Boleto", copia: true, acao: "copiar", toast: "Linha digitável copiada" };
    case "aguardando": return podeConfirmar
      ? { rotulo: "Confirmar conta", copia: false, acao: "confirmar", toast: null }
      : { rotulo: "Aguardando confirmação", copia: false, acao: "nenhuma", toast: null };
    case "sem_dado": return { rotulo: "Cadastrar dados", copia: false, acao: "cadastrar", toast: null };
    case "ler_boleto": return { rotulo: "Ler boleto", copia: false, acao: "ler_boleto", toast: null };
  }
}

export interface CobrancaDados {
  cliente: string; descricao: string; valor: number; vencimento: string;
  conta: { nome: string; chave_pix?: string | null; banco?: string | null; agencia?: string | null; conta?: string | null; titular?: string | null };
}
export function montarCobranca(d: CobrancaDados): string {
  const linhas = [`Olá, ${d.cliente}.`, "", `${d.descricao}`, `Valor: ${brl(d.valor)}`, `Vencimento: ${dataBR(d.vencimento)}`, ""];
  if (d.conta.chave_pix) linhas.push(`Pix: ${d.conta.chave_pix}`);
  if (d.conta.banco && d.conta.agencia && d.conta.conta) linhas.push(`${d.conta.banco} · agência ${d.conta.agencia} · conta ${d.conta.conta}`);
  if (d.conta.titular) linhas.push(`Titular: ${d.conta.titular}`);
  linhas.push("", "Equipe MFM");
  return linhas.join("\n");
}

export interface FraseResumoDados {
  tipo: "saida" | "entrada"; valor: number | null; favorecido?: string | null; centro?: string | null;
  vencimento?: string | null; conta?: string | null; forma?: string | null; parcelas?: number | null;
}
export interface TrechoFrase { texto: string; numero?: boolean }
export function montarFraseResumo(d: FraseResumoDados): TrechoFrase[] {
  const t: TrechoFrase[] = [{ texto: d.tipo === "saida" ? "Saída de " : "Entrada de " }];
  t.push(d.valor != null && d.valor > 0 ? { texto: brl(d.valor), numero: true } : { texto: "valor a definir" });
  if (d.parcelas && d.parcelas > 1) t.push({ texto: " em " }, { texto: String(d.parcelas), numero: true }, { texto: " vezes" });
  if (d.favorecido) t.push({ texto: `${d.tipo === "saida" ? " para " : " de "}${d.favorecido}` });
  const resto: TrechoFrase[][] = [];
  if (d.centro) resto.push([{ texto: d.centro }]);
  if (d.vencimento) resto.push([{ texto: "vence " }, { texto: dataBR(d.vencimento).slice(0, 5), numero: true }]);
  if (d.conta) resto.push([{ texto: d.conta }]);
  if (d.forma) resto.push([{ texto: d.forma }]);
  for (const r of resto) t.push({ texto: " · " }, ...r);
  return t;
}
