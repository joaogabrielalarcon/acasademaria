import { useMemo, useState } from "react";
import { brl, dataBR, plural } from "@/lib/caixa-format";
import type { CaixaConta, CaixaLinha, CaixaPagina } from "@/services/caixa-v2";
import { CaixaLinhaItem, type CaixaLinhaAcoes } from "./CaixaLinhaItem";
import { CaixaCabecalho, Vazio } from "./CaixaGrupos";

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

/** Statement grouped by day; end-of-day balance per account for totals roles, count otherwise. */
export function CaixaExtrato({ linhas, saldosDia, totais, contas, acoes, hoje, selecionadas, onSelecionar }: {
  linhas: CaixaLinha[]; saldosDia: CaixaPagina["saldos_dia"]; totais: boolean; contas: CaixaConta[]; acoes: CaixaLinhaAcoes; hoje: string;
  selecionadas: Set<string>; onSelecionar: (id: string, v: boolean) => void;
}) {
  const [aberta, setAberta] = useState<string | null>(null);
  const dias = useMemo(() => { const m = new Map<string, CaixaLinha[]>(); for (const l of linhas) { const d = l.dia ?? l.data_pagamento ?? ""; m.set(d, [...(m.get(d) ?? []), l]); } return [...m.entries()]; }, [linhas]);
  if (linhas.length === 0) return <div className="rounded-lg bg-card shadow-e2"><Vazio titulo="Nada pago neste mês ainda." texto="Quando uma baixa for registrada, ela aparece aqui." /></div>;
  return (
    <div className="rounded-lg bg-card py-3 shadow-e2">
      <CaixaCabecalho aba="extrato" ordem={null} onOrdem={() => undefined} />
      {dias.map(([dia, rows]) => {
        const saldos = totais ? saldosDia?.[dia] : null;
        return (
          <section key={dia} aria-label={dataBR(dia)} className="border-t border-border/60 first:border-t-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-3 pb-1 pt-4">
              <h3 className="text-sm font-medium">{dia ? `${DIAS[new Date(`${dia}T12:00:00Z`).getUTCDay()]} · ${dataBR(dia)}` : "Sem data"}</h3>
              <p className="text-xs text-ink-secondary">{saldos ? saldos.map((s) => <span key={s.id} className="ml-3">{s.nome} <span className="font-sans tabular-nums text-foreground">{brl(Number(s.saldo))}</span></span>) : <><span className="font-sans tabular-nums">{rows.length}</span> {plural(rows.length, "movimento", "movimentos")}</>}</p>
            </div>
            {rows.map((l) => <CaixaLinhaItem key={l.id} linha={l} aba="extrato" hoje={hoje} contas={contas} acoes={acoes} selecionada={selecionadas.has(l.id)} onSelecionar={(v) => onSelecionar(l.id, v)} aberta={aberta === l.id} onAbrir={() => setAberta((c) => (c === l.id ? null : l.id))} />)}
          </section>
        );
      })}
    </div>
  );
}
