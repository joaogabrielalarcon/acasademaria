import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Barcode, Check, ChevronDown, Clock, Landmark, MessageSquare, MoreHorizontal, Paperclip, Plus, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { brl, dataBR, relativoVencimento } from "@/lib/caixa-format";
import { caixaCopiarPagamento, type CaixaAba, type CaixaConta, type CaixaLinha } from "@/services/caixa-v2";
import { CaixaLinhaDetalhe } from "./CaixaLinhaDetalhe";
import { toast } from "sonner";

export const CAIXA_GRID = "md:grid-cols-[1.75rem_7.5rem_minmax(0,1fr)_minmax(0,11rem)_9.5rem_8.5rem_7.5rem_6.5rem_2.75rem_2.75rem]";

export interface CaixaLinhaAcoes {
  pay: (rows: CaixaLinha[]) => void; edit: (row: CaixaLinha) => void; duplicate: (row: CaixaLinha) => void;
  cancel: (rows: CaixaLinha[]) => void; attach: (row: CaixaLinha) => void; setConta: (row: CaixaLinha, contaId: string) => void;
}

function CopiarBotao({ linha }: { linha: CaixaLinha }) {
  const [busy, setBusy] = useState(false);
  if (linha.copiar === "sem_dado") return <Button variant="link" size="sm" className="h-11 px-0 text-xs" onClick={() => toast.info("O cadastro de dados de pagamento chega com o painel de lançamento.")}>Cadastrar dados</Button>;
  if (linha.copiar === "aguardando") return <Tooltip><TooltipTrigger asChild><span className="inline-flex h-11 items-center gap-1 text-xs text-ink-secondary"><Clock className="h-3.5 w-3.5" />Aguardando</span></TooltipTrigger><TooltipContent>Aguardando confirmação do dado de pagamento</TooltipContent></Tooltip>;
  const Icon = linha.copiar === "pix" ? QrCode : linha.copiar === "boleto" ? Barcode : Landmark;
  const rotulo = linha.copiar === "pix" ? "Pix" : linha.copiar === "boleto" ? "Boleto" : "Conta";
  return (
    <Button variant="ghost" size="sm" className="h-11 gap-1.5 px-2" disabled={busy} aria-label={`Copiar dado de pagamento de ${linha.favorecido ?? linha.descricao}`}
      onClick={async () => {
        setBusy(true);
        try {
          const r = await caixaCopiarPagamento(linha.id);
          if (r.status !== "ok" || !r.texto) { toast.error(r.status === "aguardando" ? "Aguardando confirmação do dado." : "Sem dado de pagamento cadastrado."); return; }
          await navigator.clipboard.writeText(r.texto);
          toast.success("Dados copiados");
        } catch { toast.error("Não foi possível copiar. Tente de novo."); } finally { setBusy(false); }
      }}>
      <Icon className="h-4 w-4" /><span className="text-xs">{rotulo}</span>
    </Button>
  );
}

export function CaixaLinhaItem({ linha, aba, selecionada, onSelecionar, aberta, onAbrir, contas, acoes, hoje }: {
  linha: CaixaLinha; aba: CaixaAba; selecionada: boolean; onSelecionar: (v: boolean) => void; aberta: boolean; onAbrir: () => void;
  contas: CaixaConta[]; acoes: CaixaLinhaAcoes; hoje: string;
}) {
  const reduce = useReducedMotion();
  const [contaAberta, setContaAberta] = useState(false);
  const extrato = aba === "extrato";
  const data = extrato ? linha.data_pagamento : linha.data_vencimento;
  const vencido = !extrato && linha.grupo === "vencidos";
  const venceHoje = !extrato && linha.grupo === "hoje";
  const rel = extrato ? null : relativoVencimento(linha.data_vencimento, hoje);
  return (
    <div className="border-b border-border/60 last:border-b-0">
      <div className={cn("grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-2.5 transition-colors hover:bg-muted/40", CAIXA_GRID, aberta && "bg-muted/40")}>
        <Checkbox aria-label={`Selecionar ${linha.descricao}`} checked={selecionada} onCheckedChange={(v) => onSelecionar(v === true)} />
        <div className="order-3 col-span-3 text-sm md:order-none md:col-span-1">
          <span className={cn("tabular-nums", vencido && "font-medium text-carmim", venceHoje && "font-medium text-primary")}>{dataBR(data)}</span>
          {rel && <span className={cn("ml-1.5 text-xs md:ml-0 md:block", vencido ? "text-carmim" : "text-ink-secondary")}>{rel}</span>}
        </div>
        <button type="button" onClick={onAbrir} className="min-w-0 text-left">
          <span className="flex items-center gap-2">
            <span className="truncate font-medium" title={linha.favorecido ?? linha.descricao}>{linha.favorecido ?? linha.descricao}</span>
            {linha.revisar && <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-ambar">A revisar</span>}
            {linha.tem_observacao && <Tooltip><TooltipTrigger asChild><MessageSquare aria-label="Observação" className="h-3.5 w-3.5 shrink-0 text-ink-secondary" /></TooltipTrigger><TooltipContent className="max-w-xs">{linha.observacoes}</TooltipContent></Tooltip>}
            {linha.tem_anexo && <Paperclip aria-label="Tem anexo" className="h-3.5 w-3.5 shrink-0 text-ink-secondary" />}
          </span>
          {linha.favorecido && <span className="block truncate text-xs text-ink-secondary" title={linha.descricao}>{linha.descricao}{linha.parcela_total ? ` · ${linha.parcela_numero}/${linha.parcela_total}` : ""}</span>}
        </button>
        <span className="hidden truncate text-sm text-ink-secondary md:block" title={linha.centro_custo ?? ""}>{linha.centro_custo ?? <span className="text-ambar">Sem centro</span>}</span>
        <div className="hidden md:block">
          {linha.conta ? <span className="block truncate text-sm" title={linha.conta}>{linha.conta}</span> : (
            <Popover open={contaAberta} onOpenChange={setContaAberta}>
              <PopoverTrigger asChild><Button variant="outline" size="sm" className="h-8 border-dashed px-2 text-xs text-ink-secondary"><Plus className="mr-1 h-3 w-3" />Definir conta</Button></PopoverTrigger>
              <PopoverContent className="w-56 p-1" align="start">
                {contas.map((c) => <button key={c.id} type="button" className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { setContaAberta(false); acoes.setConta(linha, c.id); }}>{c.nome}</button>)}
              </PopoverContent>
            </Popover>
          )}
        </div>
        <span className="text-right font-sans text-sm font-medium tabular-nums">{linha.tipo === "saida" ? "−" : ""}{brl(Number(linha.valor))}</span>
        <div className="hidden md:block">{!extrato && <CopiarBotao linha={linha} />}</div>
        <div className="hidden md:block">{linha.status === "previsto" && <Button size="sm" variant="outline" className="h-9" onClick={() => acoes.pay([linha])}><Check className="mr-1 h-3.5 w-3.5" />Dar baixa</Button>}</div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="hidden h-11 w-11 md:inline-flex" aria-label={`Mais ações de ${linha.descricao}`}><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => acoes.edit(linha)}>Editar</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => acoes.duplicate(linha)}>Duplicar</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => acoes.attach(linha)}>Anexar comprovante</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => acoes.cancel([linha])}>Cancelar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="icon" className="hidden h-11 w-11 md:inline-flex" aria-expanded={aberta} aria-label={aberta ? "Fechar detalhes" : "Abrir detalhes"} onClick={onAbrir}>
          <ChevronDown className={cn("h-4 w-4 transition-transform", aberta && "rotate-180")} />
        </Button>
      </div>
      <AnimatePresence initial={false}>
        {aberta && (
          <motion.div initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.18 }}>
            <CaixaLinhaDetalhe id={linha.id} onEdit={() => acoes.edit(linha)} onDuplicate={() => acoes.duplicate(linha)} onAttach={() => acoes.attach(linha)} onCancel={() => acoes.cancel([linha])} />
            <div className="flex gap-2 px-4 pb-4 md:hidden">
              {linha.status === "previsto" && <Button className="h-11 flex-1" onClick={() => acoes.pay([linha])}>Dar baixa</Button>}
              {!extrato && <CopiarBotao linha={linha} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
