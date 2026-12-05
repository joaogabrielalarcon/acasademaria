import { useQuery } from "@tanstack/react-query";
import { Paperclip, Pencil, Copy, X, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { caixaDetalhe, historicoUnico, type CaixaHistorico } from "@/services/caixa-v2";
import { getFinancialReceiptUrl } from "@/services/financeiro-comprovantes";
import { brl, dataBR } from "@/lib/caixa-format";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";

const CAMPOS: Record<string, string> = {
  descricao: "descrição", valor: "valor", status: "situação", data_vencimento: "vencimento", data_pagamento: "pagamento",
  conta_id: "conta", categoria_id: "categoria", projeto_id: "projeto", area_id: "área", forma_pagamento: "forma",
  observacoes: "observação", comprovante_path: "comprovante", documento_path: "documento", revisar: "a revisar",
};
const FORMAS: Record<string, string> = { pix: "Pix", boleto: "Boleto", transferencia: "Transferência", cartao: "Cartão", dinheiro: "Dinheiro", debito_automatico: "Débito automático", outro: "Outro" };

function frase(h: CaixaHistorico): string {
  if (h.acao === "insert") return "lançou";
  if (h.acao === "delete") return "removeu";
  if (h.acao === "status") return `mudou a situação para ${String(h.depois ?? "")}`;
  const depois = (h.depois && typeof h.depois === "object" && !Array.isArray(h.depois)) ? Object.keys(h.depois as Record<string, Json>) : [];
  const nomes = depois.map((k) => CAMPOS[k]).filter(Boolean);
  return nomes.length ? `alterou ${nomes.join(", ")}` : "alterou o lançamento";
}

async function abrir(path: string) {
  try { window.open(await getFinancialReceiptUrl(path), "_blank", "noopener,noreferrer"); }
  catch { toast.error("Não foi possível abrir o arquivo. Tente de novo."); }
}

export function CaixaLinhaDetalhe({ id, onEdit, onDuplicate, onAttach, onCancel }: { id: string; onEdit: () => void; onDuplicate: () => void; onAttach: () => void; onCancel: () => void }) {
  const q = useQuery({ queryKey: ["caixa", "detalhe", id], queryFn: () => caixaDetalhe(id), staleTime: 30_000 });
  if (q.isLoading) return <div className="space-y-2 p-4"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-1/3" /></div>;
  if (q.error || !q.data) return <div role="alert" className="flex items-center gap-3 p-4 text-sm"><span>Não foi possível abrir os detalhes.</span><Button size="sm" variant="outline" onClick={() => q.refetch()}>Tentar novamente</Button></div>;
  const { lancamento: l, dado_pagamento: d, documentos: docs } = q.data;
  const hist = historicoUnico(q.data.historico);
  const campo = (rotulo: string, valor: string | null) => <div><dt className="type-label">{rotulo}</dt><dd className="mt-1 text-sm">{valor || "Não informado"}</dd></div>;
  return (
    <div className="grid gap-6 bg-muted/40 px-4 py-5 md:grid-cols-3 md:px-8">
      <dl className="grid grid-cols-2 gap-4 md:col-span-2">
        {campo("Descrição", String(l.descricao ?? ""))}
        {campo("Valor", brl(Number(l.valor ?? 0)))}
        {campo("Vencimento", dataBR((l.data_vencimento as string) ?? null))}
        {campo("Competência", dataBR((l.data_movimentacao as string) ?? null))}
        {campo("Forma", l.forma_pagamento ? FORMAS[String(l.forma_pagamento)] ?? String(l.forma_pagamento) : null)}
        {campo("Parcela", l.parcela_numero ? `${l.parcela_numero}/${l.parcela_total}` : null)}
        {campo("Dado de pagamento", d ? `${d.tipo === "pix" ? "Pix" : "Conta"} ${d.apelido ?? d.banco ?? ""} final ${d.final}${d.confirmado ? "" : " · aguardando confirmação"}` : "Sem dado cadastrado")}
        {campo("Documento", docs.numero_documento)}
        {l.observacoes ? <div className="col-span-2">{campo("Observação", String(l.observacoes))}</div> : null}
        <div className="col-span-2 flex flex-wrap gap-2">
          {docs.documento_path && <Button size="sm" variant="outline" onClick={() => abrir(docs.documento_path ?? "")}><Paperclip className="mr-2 h-4 w-4" />Abrir documento</Button>}
          {docs.comprovante_path && <Button size="sm" variant="outline" onClick={() => abrir(docs.comprovante_path ?? "")}><Paperclip className="mr-2 h-4 w-4" />Abrir comprovante</Button>}
        </div>
      </dl>
      <div className="space-y-3">
        <p className="type-label">Histórico</p>
        {hist.length === 0 ? <p className="text-sm text-ink-secondary">Ainda sem alterações registradas.</p> : (
          <ol className="space-y-2">
            {hist.slice(0, 8).map((h, i) => <li key={`${h.quando}-${i}`} className="text-sm"><span className="font-medium">{h.quem ?? "Sistema"}</span> {frase(h)}<span className="block text-xs text-ink-secondary">{new Date(h.quando).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}{h.motivo ? ` · ${h.motivo}` : ""}</span></li>)}
          </ol>
        )}
        <div className="flex flex-wrap gap-2 pt-2">
          <Button size="sm" variant="outline" onClick={onEdit}><Pencil className="mr-2 h-4 w-4" />Editar</Button>
          <Button size="sm" variant="outline" onClick={onDuplicate}><Copy className="mr-2 h-4 w-4" />Duplicar</Button>
          <Button size="sm" variant="outline" onClick={onAttach}><Upload className="mr-2 h-4 w-4" />Anexar comprovante</Button>
          <Button size="sm" variant="ghost" onClick={onCancel}><X className="mr-2 h-4 w-4" />Cancelar</Button>
        </div>
      </div>
    </div>
  );
}
