export const brl = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dataBR = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "Sem data");
export const hojeSP = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());

export function diasAte(iso: string, hoje = hojeSP()): number {
  return Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${hoje}T12:00:00Z`)) / 86400000);
}
export function relativoVencimento(iso: string | null, hoje = hojeSP()): string | null {
  if (!iso) return null;
  const d = diasAte(iso, hoje);
  if (d === 0) return "hoje";
  if (d === 1) return "amanhã";
  if (d > 1) return `em ${d} dias`;
  if (d === -1) return "ontem";
  return `há ${-d} dias`;
}
export const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios);
