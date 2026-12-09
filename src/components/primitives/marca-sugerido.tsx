import { Sparkles } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Small "sugerido" mark for any field filled by a suggestion; always swappable. */
export function MarcaSugerido({ motivo }: { motivo?: string }) {
  const marca = <span tabIndex={motivo ? 0 : undefined} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-ink-secondary"><Sparkles aria-hidden className="h-3 w-3" />sugerido</span>;
  return motivo ? <Tooltip><TooltipTrigger asChild>{marca}</TooltipTrigger><TooltipContent>{motivo}</TooltipContent></Tooltip> : marca;
}
