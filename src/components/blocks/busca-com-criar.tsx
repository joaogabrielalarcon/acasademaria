import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ItemBusca { id: string; rotulo: string; detalhe?: string | null; grupo?: string | null; pendente?: boolean }
export interface ResultadoBusca { itens: ItemBusca[]; parecidos: ItemBusca[] }

/** Server search (250 ms wait, up to 8) with "Você quis dizer…?" then "Cadastrar «nome»". */
export function BuscaComCriar({ chave, rotulo, valor, onEscolher, buscar, onCadastrar, grupos, placeholder = "Digite para buscar" }: {
  chave: string; rotulo: string; valor: ItemBusca | null; onEscolher: (i: ItemBusca) => void;
  buscar: (termo: string) => Promise<ResultadoBusca>; onCadastrar?: (termo: string) => void;
  /** When set, an empty search navigates these groups (used by categories). */
  grupos?: ItemBusca[]; placeholder?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [termo, setTermo] = useState("");
  const [espera, setEspera] = useState("");
  const [grupo, setGrupo] = useState<string | null>(null);
  useEffect(() => { const t = setTimeout(() => setEspera(termo.trim()), 250); return () => clearTimeout(t); }, [termo]);
  const navegando = !!grupos && !espera;
  const q = useQuery({ queryKey: ["busca", chave, espera], queryFn: () => buscar(espera), enabled: aberto && !navegando && espera.length > 0, placeholderData: keepPreviousData, staleTime: 30_000 });
  const itens = (q.data?.itens ?? []).slice(0, 8);
  const parecidos = (q.data?.parecidos ?? []).slice(0, 3);
  const nomesGrupo = useMemo(() => [...new Set((grupos ?? []).map((g) => g.grupo ?? "Outras"))], [grupos]);
  const escolher = (i: ItemBusca) => { onEscolher(i); setAberto(false); setTermo(""); setGrupo(null); };
  const linha = (i: ItemBusca) => (
    <CommandItem key={i.id} value={i.id} onSelect={() => escolher(i)} className="min-h-11">
      <Check className={cn("mr-2 h-4 w-4", valor?.id === i.id ? "opacity-100" : "opacity-0")} />
      <span className="min-w-0 flex-1"><span className="block truncate">{i.rotulo}</span>{i.detalhe && <span className="block truncate text-xs text-ink-secondary">{i.detalhe}</span>}</span>
      {i.pendente && <span className="ml-2 shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-ambar">aguardando aprovação</span>}
    </CommandItem>
  );
  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={aberto} aria-label={rotulo} className="h-11 w-full justify-between font-normal">
          <span className={cn("truncate", !valor && "text-ink-field")}>{valor ? valor.rotulo : placeholder}</span><ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-72 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput value={termo} onValueChange={setTermo} placeholder={placeholder} />
          <CommandList>
            {navegando && (grupo === null
              ? <CommandGroup heading="Grupos">{nomesGrupo.map((g) => <CommandItem key={g} value={`g-${g}`} onSelect={() => setGrupo(g)} className="min-h-11"><span className="flex-1">{g}</span><ChevronRight className="h-4 w-4 opacity-50" /></CommandItem>)}</CommandGroup>
              : <CommandGroup heading={grupo}>
                  <CommandItem value="voltar" onSelect={() => setGrupo(null)} className="min-h-11 text-ink-secondary"><ChevronLeft className="mr-2 h-4 w-4" />Todos os grupos</CommandItem>
                  {(grupos ?? []).filter((g) => (g.grupo ?? "Outras") === grupo).map(linha)}
                </CommandGroup>)}
            {!navegando && espera && (
              <>
                {q.isFetching && itens.length === 0 && <div className="px-3 py-4 text-sm text-ink-secondary">Buscando…</div>}
                {itens.length > 0 && <CommandGroup>{itens.map(linha)}</CommandGroup>}
                {!q.isFetching && itens.length === 0 && parecidos.length > 0 && <CommandGroup heading="Você quis dizer…?">{parecidos.map(linha)}</CommandGroup>}
                {!q.isFetching && itens.length === 0 && parecidos.length === 0 && <CommandEmpty>Nada com esse nome ainda.</CommandEmpty>}
                {onCadastrar && !itens.some((i) => i.rotulo.toLowerCase() === espera.toLowerCase()) && (
                  <CommandGroup><CommandItem value="cadastrar" onSelect={() => { setAberto(false); onCadastrar(espera); }} className="min-h-11 text-primary"><Plus className="mr-2 h-4 w-4" />Cadastrar «{espera}»</CommandItem></CommandGroup>
                )}
              </>
            )}
            {!navegando && !espera && <div className="px-3 py-4 text-sm text-ink-secondary">Digite parte do nome.</div>}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
