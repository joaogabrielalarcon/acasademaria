import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CaixaCatalogos } from "@/services/caixa-v2";

type Aba = "pagar" | "receber" | "extrato";

/** Filters panel; every value lives in the URL and shows as a removable chip on the page. */
export function CaixaFiltrosPainel({ aba, valor, setParam, catalogos, ativos }: {
  aba: Aba; valor: (k: string) => string | null; setParam: (k: string, v: string | null) => void; catalogos: CaixaCatalogos | undefined; ativos: number;
}) {
  const sel = (k: string, rotulo: string, itens: Array<{ id: string; nome: string }>, inativas?: Array<{ id: string; nome: string }>) => (
    <div className="space-y-1.5"><Label>{rotulo}</Label>
      <Select value={valor(k) || "todas"} onValueChange={(v) => setParam(k, v === "todas" ? null : v)}>
        <SelectTrigger aria-label={`Filtrar ${rotulo.toLowerCase()}`} className="h-11"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Todas</SelectItem>
          <SelectGroup>{itens.map((i) => <SelectItem key={i.id} value={i.id}>{i.nome}</SelectItem>)}</SelectGroup>
          {inativas && inativas.length > 0 && <SelectGroup><SelectLabel>Inativas</SelectLabel>{inativas.map((i) => <SelectItem key={i.id} value={i.id}>{i.nome}</SelectItem>)}</SelectGroup>}
        </SelectContent>
      </Select>
    </div>
  );
  const marca = (k: string, rotulo: string) => <label className="flex min-h-11 items-center gap-2 text-sm"><Checkbox checked={valor(k) === "1"} onCheckedChange={(v) => setParam(k, v === true ? "1" : null)} />{rotulo}</label>;
  const contas = catalogos?.contas ?? [];
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="outline" className="h-11"><SlidersHorizontal className="mr-2 h-4 w-4" />Filtros{ativos ? <span className="ml-2 font-sans tabular-nums">{ativos}</span> : null}</Button></PopoverTrigger>
      <PopoverContent align="start" className="max-h-[70vh] w-80 space-y-3 overflow-y-auto">
        {sel("conta", "Conta", contas.filter((c) => c.ativo), aba === "extrato" ? contas.filter((c) => !c.ativo) : undefined)}
        {sel("projeto", "Projeto", (catalogos?.projetos ?? []).map((p) => ({ id: p.id, nome: p.cliente ? `${p.titulo} · ${p.cliente}` : p.titulo })))}
        {sel("area", "Área", catalogos?.areas ?? [])}
        {sel("categoria", "Categoria", (catalogos?.categorias ?? []).filter((c) => aba === "extrato" || c.tipo === (aba === "receber" ? "entrada" : "saida")))}
        {aba === "extrato" && (
          <div className="space-y-1.5"><Label>Critério de data</Label>
            <Select value={valor("criterio") || "pagamento"} onValueChange={(v) => setParam("criterio", v === "pagamento" ? null : v)}>
              <SelectTrigger aria-label="Critério de data" className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="pagamento">Data de pagamento</SelectItem><SelectItem value="vencimento">Data de vencimento</SelectItem><SelectItem value="competencia">Competência</SelectItem></SelectContent>
            </Select>
          </div>
        )}
        {marca("revisar", "Só a revisar")}
        {aba !== "extrato" && marca("sem_conta", "Sem conta definida")}
        {aba === "pagar" && marca("sem_dado", "Favorecido sem dado de pagamento")}
      </PopoverContent>
    </Popover>
  );
}
