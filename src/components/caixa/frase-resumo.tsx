import { montarFraseResumo, type FraseResumoDados } from "@/lib/caixa-pecas";

/** Live summary sentence shown before saving; numbers always in the sans face. */
export function FraseResumo({ dados }: { dados: FraseResumoDados }) {
  return (
    <p aria-live="polite" className="rounded-lg border-l-2 border-l-primary bg-muted/50 px-4 py-3 font-sans text-sm leading-relaxed">
      {montarFraseResumo(dados).map((t, i) => t.numero ? <span key={i} className="font-semibold tabular-nums">{t.texto}</span> : <span key={i}>{t.texto}</span>)}
    </p>
  );
}
