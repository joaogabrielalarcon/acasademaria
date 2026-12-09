import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface LinhaAbertaHistorico { quem: string | null; frase: string; quando: string; motivo?: string | null }

/** Expanded row: fields, payment data and documents, origin, history (newest first, "ver tudo"). */
export function LinhaAberta({ campos, pagamento, documentos, origem, historico, acoes }: {
  campos: Array<{ rotulo: string; valor: ReactNode }>; pagamento?: ReactNode;
  documentos: Array<{ rotulo: string; onAbrir: () => void }>; origem?: { rotulo: string; href: string } | null;
  historico: LinhaAbertaHistorico[]; acoes: ReactNode;
}) {
  const [tudo, setTudo] = useState(false);
  const hist = tudo ? historico : historico.slice(0, 5);
  return (
    <div className="grid gap-6 bg-muted/40 px-4 py-5 md:grid-cols-3 md:px-8">
      <div className="space-y-5 md:col-span-2">
        <dl className="grid grid-cols-2 gap-4">
          {campos.map((c) => <div key={c.rotulo}><dt className="type-label">{c.rotulo}</dt><dd className="mt-1 text-sm">{c.valor || "Não informado"}</dd></div>)}
        </dl>
        {pagamento && <div><p className="type-label">Dados de pagamento</p><div className="mt-1 text-sm">{pagamento}</div></div>}
        {(documentos.length > 0 || origem) && (
          <div className="flex flex-wrap gap-2">
            {documentos.map((d) => <Button key={d.rotulo} size="sm" variant="outline" onClick={d.onAbrir}><Paperclip className="mr-2 h-4 w-4" />{d.rotulo}</Button>)}
            {origem && <Button size="sm" variant="ghost" asChild><Link to={origem.href}>De onde veio: {origem.rotulo}<ArrowUpRight className="ml-1 h-4 w-4" /></Link></Button>}
          </div>
        )}
      </div>
      <div className="space-y-3">
        <p className="type-label">Histórico</p>
        {historico.length === 0 ? <p className="text-sm text-ink-secondary">Ainda sem alterações registradas.</p> : (
          <ol className="space-y-2">
            {hist.map((h, i) => <li key={`${h.quando}-${i}`} className="text-sm"><span className="font-medium">{h.quem ?? "Sistema"}</span> {h.frase}
              <span className="block text-xs text-ink-secondary">{new Date(h.quando).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}{h.motivo ? ` · ${h.motivo}` : ""}</span></li>)}
          </ol>
        )}
        {historico.length > 5 && <Button size="sm" variant="link" className="px-0" onClick={() => setTudo((v) => !v)}>{tudo ? "Ver menos" : "Ver tudo"}</Button>}
        <div className="flex flex-wrap gap-2 pt-2">{acoes}</div>
      </div>
    </div>
  );
}
