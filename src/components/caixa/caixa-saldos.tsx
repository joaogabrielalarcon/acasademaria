import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brl } from "@/lib/caixa-format";
import type { CaixaResumo } from "@/services/caixa-v2";

type Empresas = NonNullable<CaixaResumo["saldo_por_empresa"]>;

/** Balances by company. Full strip only on Resumo; compact line elsewhere. Callers render nothing for roles without totals. */
export function CaixaSaldos({ empresas, ocultar, onOcultar, compacto }: { empresas: Empresas; ocultar: boolean; onOcultar: () => void; compacto?: boolean }) {
  if (empresas.length === 0) return null;
  const v = (n: number) => (ocultar ? "R$ ••••" : brl(Number(n)));
  if (compacto) return (
    <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-secondary">
      {empresas.map((e) => <span key={e.empresa}>{e.empresa} <span className="font-sans font-medium tabular-nums text-foreground">{v(e.saldo)}</span></span>)}
    </p>
  );
  return (
    <div className="flex flex-wrap items-stretch gap-3">
      {empresas.map((e) => (
        <div key={e.empresa} className="min-w-52 flex-1 rounded-lg bg-card px-5 py-4 shadow-e1">
          <p className="type-label">{e.empresa}</p>
          <p className="mt-1 font-sans text-2xl font-semibold tabular-nums">{v(e.saldo)}</p>
          <p className="mt-1 text-xs text-ink-secondary">{e.contas.map((c) => `${c.nome}${ocultar ? "" : ` ${brl(Number(c.saldo))}`}`).join(" · ")}</p>
        </div>
      ))}
      <Button variant="ghost" className="self-center" onClick={onOcultar}>{ocultar ? <Eye className="mr-2 h-4 w-4" /> : <EyeOff className="mr-2 h-4 w-4" />}{ocultar ? "Mostrar valores" : "Ocultar valores"}</Button>
    </div>
  );
}
