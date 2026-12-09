import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export interface CamadaCtx { escolher: (valor: unknown, mensagem?: string) => void; voltar: () => void; empilhar: (c: Camada) => void }
export interface Camada { id: string; titulo: string; conteudo: (ctx: CamadaCtx) => ReactNode; onEscolher?: (valor: unknown) => void }
interface PainelApi { abrir: (c: Camada) => void; empilhar: (c: Camada) => void; fechar: () => void; profundidade: number }

const PainelCtx = createContext<PainelApi | null>(null);
export function usePainelEmpilhado(): PainelApi {
  const ctx = useContext(PainelCtx);
  if (!ctx) throw new Error("usePainelEmpilhado must be used within PainelEmpilhadoProvider");
  return ctx;
}

/** Stackable right panel without overlay: the list stays visible, Esc closes one layer at a time. */
export function PainelEmpilhadoProvider({ children }: { children: ReactNode }) {
  const [pilha, setPilha] = useState<Camada[]>([]);
  const voltar = useCallback(() => setPilha((p) => p.slice(0, -1)), []);
  const empilhar = useCallback((c: Camada) => setPilha((p) => [...p, c]), []);
  const api = useMemo<PainelApi>(() => ({ abrir: (c) => setPilha([c]), empilhar, fechar: () => setPilha([]), profundidade: pilha.length }), [empilhar, pilha.length]);
  const topo = pilha[pilha.length - 1];
  const ctx: CamadaCtx = {
    voltar, empilhar,
    escolher: (valor, mensagem) => { topo?.onEscolher?.(valor); voltar(); if (mensagem) toast.success(mensagem); },
  };
  return (
    <PainelCtx.Provider value={api}>
      {children}
      <DialogPrimitive.Root open={pilha.length > 0} modal={false} onOpenChange={(o) => { if (!o) setPilha([]); }}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content
            onEscapeKeyDown={(e) => { e.preventDefault(); voltar(); }}
            onInteractOutside={(e) => e.preventDefault()}
            className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border bg-background shadow-xl data-[state=open]:animate-in data-[state=open]:slide-in-from-right sm:max-w-[520px] motion-reduce:animate-none">
            {topo && (
              <>
                <header className="space-y-2 border-b border-border px-5 py-4">
                  <nav aria-label="Trilha" className="flex flex-wrap items-center gap-1 text-xs text-ink-secondary">
                    {pilha.map((c, i) => (
                      <span key={c.id} className="inline-flex items-center gap-1">
                        {i > 0 && <span aria-hidden>›</span>}
                        {i < pilha.length - 1
                          ? <button type="button" className="rounded hover:text-foreground hover:underline" onClick={() => setPilha((p) => p.slice(0, i + 1))}>{c.titulo}</button>
                          : <span aria-current="page" className="font-medium text-foreground">{c.titulo}</span>}
                      </span>
                    ))}
                  </nav>
                  <div className="flex items-center gap-2">
                    {pilha.length > 1 && <Button variant="ghost" size="sm" className="h-11 -ml-2" onClick={voltar}><ArrowLeft className="mr-1 h-4 w-4" />Voltar</Button>}
                    <DialogPrimitive.Title className="type-h3 flex-1 truncate">{topo.titulo}</DialogPrimitive.Title>
                    <DialogPrimitive.Close asChild><Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Fechar painel"><X className="h-4 w-4" /></Button></DialogPrimitive.Close>
                  </div>
                  <DialogPrimitive.Description className="sr-only">Painel lateral. Esc volta uma camada.</DialogPrimitive.Description>
                </header>
                <div key={topo.id} className="flex-1 overflow-y-auto px-5 py-5 animate-in fade-in-0 motion-reduce:animate-none">{topo.conteudo(ctx)}</div>
              </>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </PainelCtx.Provider>
  );
}
