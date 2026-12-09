import { useRef, useState } from "react";
import { Loader2, Paperclip, Send, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { EntradaAssistente } from "@/lib/assistente-preenchimento";

/** Assistant field for the top of a panel. The form always works without it. */
export function CampoAssistente({ tela, onEnviar, mensagem, onDesfazer, lendo }: {
  tela: string; onEnviar: (e: EntradaAssistente) => void; mensagem?: string | null; onDesfazer?: () => void; lendo?: boolean;
}) {
  const [texto, setTexto] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const enviar = () => { if (texto.trim() || arquivo) onEnviar({ texto: texto.trim(), arquivo, tela }); };
  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-3 shadow-sm">
      <label htmlFor="campo-assistente" className="sr-only">Conte o que é ou mande o documento</label>
      <Textarea id="campo-assistente" rows={2} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Conte o que é ou mande o documento"
        className="resize-none border-0 p-0 shadow-none focus-visible:ring-0" onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) enviar(); }} />
      <div className="flex items-center gap-2">
        <input ref={input} type="file" accept="image/*,application/pdf,audio/*" className="hidden" onChange={(e) => setArquivo(e.target.files?.[0] ?? null)} />
        <Button type="button" variant="ghost" size="sm" className="h-11" onClick={() => input.current?.click()}><Paperclip className="mr-1.5 h-4 w-4" />Anexar foto, PDF ou áudio</Button>
        {arquivo && <span className="inline-flex min-w-0 items-center gap-1 text-xs text-ink-secondary"><span className="truncate">{arquivo.name}</span>
          <button type="button" aria-label="Tirar anexo" className="rounded p-1 hover:bg-muted" onClick={() => setArquivo(null)}><X className="h-3 w-3" /></button></span>}
        <Button type="button" size="sm" className="ml-auto h-11" disabled={lendo || (!texto.trim() && !arquivo)} onClick={enviar}>
          {lendo ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}Preencher
        </Button>
      </div>
      {mensagem && (
        <div role="status" className="flex items-start gap-2 border-t border-border pt-2 text-sm">
          <p className="flex-1">{mensagem}</p>
          {onDesfazer && <Button type="button" size="sm" variant="ghost" className="h-9 shrink-0" onClick={onDesfazer}><Undo2 className="mr-1.5 h-4 w-4" />Desfazer o preenchimento</Button>}
        </div>
      )}
    </div>
  );
}
