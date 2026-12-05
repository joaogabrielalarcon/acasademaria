import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { brl, dataBR, hojeSP } from "@/lib/caixa-format";
import { caixaDetalhe, type CaixaConta, type CaixaLinha } from "@/services/caixa-v2";

export interface CaixaBaixaDados { data_pagamento: string; conta_id: string; valor?: number; novo_vencimento_restante?: string; forma_pagamento?: string; documento?: string; comprovante?: File | null }
const FORMAS = [["pix", "Pix"], ["boleto", "Boleto"], ["transferencia", "Transferência"], ["cartao", "Cartão"], ["dinheiro", "Dinheiro"], ["debito_automatico", "Débito automático"], ["outro", "Outro"]] as const;

export function CaixaBaixaDialog({ linhas, contas, contaPadrao, onClose, onConfirm }: { linhas: CaixaLinha[]; contas: CaixaConta[]; contaPadrao: (l: CaixaLinha) => string; onClose: () => void; onConfirm: (d: CaixaBaixaDados) => void }) {
  const unica = linhas.length === 1 ? linhas[0] : null;
  const [data, setData] = useState(hojeSP()); const [conta, setConta] = useState(""); const [valor, setValor] = useState("");
  const [restante, setRestante] = useState(""); const [mudarData, setMudarData] = useState(false); const [forma, setForma] = useState("");
  const [documento, setDocumento] = useState(""); const [arquivo, setArquivo] = useState<File | null>(null);
  useEffect(() => {
    if (!linhas.length) return;
    setData(hojeSP()); setConta(contaPadrao(linhas[0])); setValor(unica ? String(unica.valor) : ""); setRestante(linhas[0].data_vencimento ?? hojeSP());
    setMudarData(false); setForma(linhas[0].forma_pagamento ?? ""); setDocumento(""); setArquivo(null);
  }, [linhas, unica, contaPadrao]);
  const detalhe = useQuery({ queryKey: ["caixa", "detalhe", unica?.id], queryFn: () => caixaDetalhe(unica?.id ?? ""), enabled: Boolean(unica) });
  const pago = Number(valor.replace(",", "."));
  const parcial = unica && Number.isFinite(pago) && pago > 0 && pago < Number(unica.valor);
  const pendentes = linhas.filter((l) => l.copiar === "sem_dado" || l.copiar === "aguardando");
  const invalido = !data || !conta || (unica !== null && (!Number.isFinite(pago) || pago <= 0 || pago > Number(unica.valor)));
  const d = detalhe.data?.dado_pagamento;
  return (
    <Dialog open={linhas.length > 0} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{unica ? "Dar baixa" : `Dar baixa em ${linhas.length} lançamentos`}</DialogTitle>
          <DialogDescription>{unica ? `${unica.favorecido ?? unica.descricao} · vence ${dataBR(unica.data_vencimento)}` : "A forma e o comprovante valem para todos."}</DialogDescription>
        </DialogHeader>
        {pendentes.length > 0 && <div className="rounded-md bg-muted px-3 py-2 text-sm"><span className="font-medium text-ambar">{pendentes.length} {pendentes.length === 1 ? "lançamento" : "lançamentos"} sem dado de pagamento confirmado:</span> {pendentes.map((p) => p.favorecido ?? p.descricao).join(", ")}</div>}
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="baixa-data">Data do pagamento</Label><Input id="baixa-data" type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Pago pela conta</Label><Select value={conta || undefined} onValueChange={setConta}><SelectTrigger aria-label="Pago pela conta"><SelectValue placeholder="Escolher conta" /></SelectTrigger><SelectContent>{contas.map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectContent></Select></div>
          </div>
          {unica && <div className="space-y-1.5"><Label>Pagar para</Label><p className="text-sm text-ink-field">{detalhe.isLoading ? "Carregando..." : d ? `${d.tipo === "pix" ? "Pix" : "Conta"} ${d.apelido ?? d.banco ?? ""} final ${d.final}${d.confirmado ? "" : " · aguardando confirmação"}` : "Sem dado de pagamento cadastrado"}</p></div>}
          {unica && <div className="space-y-1.5">
            <Label htmlFor="baixa-valor">Valor pago</Label>
            <Input id="baixa-valor" inputMode="decimal" className="font-sans tabular-nums" value={valor} onChange={(e) => setValor(e.target.value)} />
            {parcial && <p className="text-sm">Fica <span className="font-sans font-medium">{brl(Number(unica.valor) - pago)}</span> em aberto para {dataBR(restante)}. <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setMudarData((v) => !v)}>Mudar a data</Button></p>}
            {parcial && mudarData && <Input aria-label="Novo vencimento do restante" type="date" value={restante} onChange={(e) => setRestante(e.target.value)} />}
          </div>}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Forma</Label><Select value={forma || undefined} onValueChange={setForma}><SelectTrigger aria-label="Forma de pagamento"><SelectValue placeholder="Escolher" /></SelectTrigger><SelectContent>{FORMAS.map(([id, n]) => <SelectItem key={id} value={id}>{n}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1.5"><Label htmlFor="baixa-doc">Documento</Label><Input id="baixa-doc" value={documento} onChange={(e) => setDocumento(e.target.value)} placeholder="Número da NF ou boleto" /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="baixa-arquivo">Comprovante</Label><Input id="baixa-arquivo" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setArquivo(e.target.files?.[0] ?? null)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Voltar</Button>
          <Button disabled={invalido} title={invalido ? "Informe data, conta e um valor válido" : undefined} onClick={() => onConfirm({ data_pagamento: data, conta_id: conta, valor: unica ? pago : undefined, novo_vencimento_restante: parcial ? restante : undefined, forma_pagamento: forma || undefined, documento: documento || undefined, comprovante: arquivo })}>Confirmar baixa</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
