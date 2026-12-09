import { useQuery } from "@tanstack/react-query";
import { Pencil, Copy, X, Upload } from "lucide-react";
import { LinhaAberta } from "./linha-aberta";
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
  const documentos = [
    ...(docs.documento_path ? [{ rotulo: "Abrir documento", onAbrir: () => abrir(docs.documento_path ?? "") }] : []),
    ...(docs.comprovante_path ? [{ rotulo: "Abrir comprovante", onAbrir: () => abrir(docs.comprovante_path ?? "") }] : []),
  ];
  return (
    <LinhaAberta
      campos={[
        { rotulo: "Descrição", valor: String(l.descricao ?? "") },
        { rotulo: "Valor", valor: brl(Number(l.valor ?? 0)) },
        { rotulo: "Vencimento", valor: dataBR((l.data_vencimento as string) ?? null) },
        { rotulo: "Competência", valor: dataBR((l.data_movimentacao as string) ?? null) },
        { rotulo: "Forma", valor: l.forma_pagamento ? FORMAS[String(l.forma_pagamento)] ?? String(l.forma_pagamento) : null },
        { rotulo: "Parcela", valor: l.parcela_numero ? `${l.parcela_numero}/${l.parcela_total}` : null },
        { rotulo: "Documento", valor: docs.numero_documento },
        ...(l.observacoes ? [{ rotulo: "Observação", valor: String(l.observacoes) }] : []),
      ]}
      pagamento={d ? `${d.tipo === "pix" ? "Pix" : "Conta"} ${d.apelido ?? d.banco ?? ""} final ${d.final}${d.confirmado ? "" : " · aguardando confirmação"}` : "Sem dado cadastrado"}
      documentos={documentos}
      historico={hist.map((h) => ({ quem: h.quem, frase: frase(h), quando: h.quando, motivo: h.motivo }))}
      acoes={<>
        <Button size="sm" variant="outline" onClick={onEdit}><Pencil className="mr-2 h-4 w-4" />Editar</Button>
        <Button size="sm" variant="outline" onClick={onDuplicate}><Copy className="mr-2 h-4 w-4" />Duplicar</Button>
        <Button size="sm" variant="outline" onClick={onAttach}><Upload className="mr-2 h-4 w-4" />Anexar comprovante</Button>
        <Button size="sm" variant="ghost" onClick={onCancel}><X className="mr-2 h-4 w-4" />Cancelar</Button>
      </>}
    />
  );
}
