import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { dataBR, relativoVencimento } from "@/lib/caixa-format";
import { estadoPrazo, type EstadoPrazo } from "@/lib/caixa-pecas";

/** Due date with relative deadline: overdue in carmine with icon, today in outlined terracotta. */
export function PrazoCelula({ data, hoje, estado, semRelativo }: { data: string | null; hoje: string; estado?: EstadoPrazo | null; semRelativo?: boolean }) {
  if (!data) return <span className="text-sm text-ink-secondary">Sem data</span>;
  const e = estado === undefined ? estadoPrazo(data, hoje) : estado;
  const rel = semRelativo ? null : relativoVencimento(data, hoje);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 text-sm md:block">
      <span className={cn("inline-flex items-center gap-1 tabular-nums", e === "vencido" && "font-medium text-carmim", e === "hoje" && "rounded px-1 font-medium text-primary ring-1 ring-primary")}>
        {e === "vencido" && <AlertCircle aria-hidden className="h-3.5 w-3.5" />}{dataBR(data)}
      </span>
      {rel && <span className={cn("text-xs md:block", e === "vencido" ? "text-carmim" : "text-ink-secondary")}>{e === "vencido" ? `vencido ${rel}` : rel}</span>}
    </span>
  );
}
