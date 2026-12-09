import { useState } from "react";
import { Barcode, Clock, FileUp, Landmark, MessageCircle, Plus, QrCode, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { rotuloCopiar, type EstadoCopiar } from "@/lib/caixa-pecas";
import { toast } from "sonner";

const ICONES = { pix: QrCode, conta: Landmark, boleto: Barcode, aguardando: Clock, sem_dado: Plus, ler_boleto: FileUp } as const;

/** Copies payment data without showing it. The text is fetched only on click. */
export function CopiarPagamento({ estado, obterTexto, podeConfirmar = false, cobranca = false, nome, onConfirmar, onCadastrar, onLerBoleto }: {
  estado: EstadoCopiar; obterTexto: () => Promise<string>; podeConfirmar?: boolean; cobranca?: boolean; nome: string;
  onConfirmar?: () => void; onCadastrar?: () => void; onLerBoleto?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const r = rotuloCopiar(estado, podeConfirmar, cobranca);
  const Icon = cobranca ? MessageCircle : r.acao === "confirmar" ? ShieldCheck : ICONES[estado];
  if (r.acao === "nenhuma") return (
    <Tooltip><TooltipTrigger asChild><span tabIndex={0} className="inline-flex h-11 items-center gap-1 text-xs text-ink-secondary"><Icon aria-hidden className="h-3.5 w-3.5" />Aguardando</span></TooltipTrigger>
      <TooltipContent>Aguardando confirmação do dado de pagamento pela direção</TooltipContent></Tooltip>
  );
  if (r.acao !== "copiar") {
    const handler = r.acao === "confirmar" ? onConfirmar : r.acao === "cadastrar" ? onCadastrar : onLerBoleto;
    return <Button variant={r.acao === "confirmar" ? "outline" : "link"} size="sm" className="h-11 gap-1.5 px-2 text-xs" onClick={handler}><Icon aria-hidden className="h-3.5 w-3.5" />{r.rotulo}</Button>;
  }
  return (
    <Button variant="ghost" size="sm" className="h-11 gap-1.5 px-2" disabled={busy} aria-label={`${cobranca ? "Copiar cobrança" : "Copiar dado de pagamento"} de ${nome}`}
      onClick={async () => {
        setBusy(true);
        try { await navigator.clipboard.writeText(await obterTexto()); toast.success(r.toast ?? "Dados copiados"); }
        catch (e) { toast.error(e instanceof Error && e.message ? e.message : "Não foi possível copiar. Tente de novo."); }
        finally { setBusy(false); }
      }}>
      <Icon aria-hidden className="h-4 w-4" /><span className="text-xs">{r.rotulo}</span>
    </Button>
  );
}
