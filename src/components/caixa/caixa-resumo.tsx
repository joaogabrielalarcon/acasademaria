import { AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brl, dataBR, hojeSP, plural } from "@/lib/caixa-format";
import type { CaixaResumo, CaixaResumoFila } from "@/services/caixa-v2";
import { PrazoCelula } from "./prazo-celula";
import { Vazio } from "./CaixaGrupos";

export type DestinoResumo = { aba: "pagar" | "receber" | "extrato"; filtro?: "revisar" | "sem_conta" | "sem_dado"; grupo?: "proximos_7" };
const N = ({ children }: { children: React.ReactNode }) => <span className="font-sans tabular-nums">{children}</span>;
const sinal = (n: number) => `${n < 0 ? "−" : ""}${brl(Math.abs(n))}`;

function Cartao({ titulo, children, destaque, acao }: { titulo: string; children: React.ReactNode; destaque?: boolean; acao?: React.ReactNode }) {
  return (
    <section className={`card-filete ${destaque ? "" : "card-filete-muted"} rounded-lg bg-card p-5 pl-6 shadow-e2`}>
      <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-display text-2xl">{titulo}</h2>{acao}</div>
      {children}
    </section>
  );
}

function Fila({ nome, fila, totais, onAbrir }: { nome: string; fila: CaixaResumoFila; totais: boolean; onAbrir: () => void }) {
  const n = fila.vencidos + fila.hoje; const hoje = hojeSP();
  const soma = totais && fila.somas ? Number(fila.somas.vencidos ?? 0) + Number(fila.somas.hoje ?? 0) : null;
  return (
    <div className="min-w-0 flex-1 space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <p className="type-label">{nome}</p>
        <span className="text-sm text-ink-secondary">{soma != null ? <N>{sinal(nome === "A pagar" ? -soma : soma)}</N> : <><N>{n}</N> {plural(n, "item", "itens")}</>}</span>
      </div>
      {n === 0 ? <p className="py-4 text-sm text-ink-secondary">Nada vencido nem para hoje.</p> : (
        <ul className="divide-y divide-border/60">
          {fila.exige.map((i) => (
            <li key={i.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-3 py-2 text-sm">
              <PrazoCelula data={i.data_vencimento} hoje={hoje} semRelativo />
              <span className="min-w-0"><span className="block truncate font-medium">{i.favorecido ?? i.descricao}</span>{i.favorecido && <span className="block truncate text-xs text-ink-secondary">{i.descricao}</span>}</span>
              <span className="font-sans tabular-nums">{nome === "A pagar" ? "−" : ""}{brl(Number(i.valor))}</span>
            </li>
          ))}
        </ul>
      )}
      <Button variant="link" className="h-11 px-0" onClick={onAbrir}>Abrir {nome}<ArrowRight className="ml-1 h-4 w-4" /></Button>
    </div>
  );
}

function Linhas({ itens }: { itens: Array<{ chave: string; nome: React.ReactNode; valor: number }> }) {
  if (itens.length === 0) return <p className="text-sm text-ink-secondary">Nada lançado neste mês.</p>;
  return <ul className="divide-y divide-border/60">{itens.map((i) => <li key={i.chave} className="flex justify-between gap-3 py-2 text-sm"><span className="min-w-0 truncate">{i.nome}</span><span className="font-sans tabular-nums">{sinal(i.valor)}</span></li>)}</ul>;
}

export function CaixaResumoAba({ data, totais, onAbrir, onRevisar }: { data: CaixaResumo; totais: boolean; onAbrir: (d: DestinoResumo) => void; onRevisar: () => void }) {
  const t = totais && data.totais_visiveis;
  const exigeN = data.filas.pagar.vencidos + data.filas.pagar.hoje + data.filas.receber.vencidos + data.filas.receber.hoje;
  const prox = data.filas.pagar.proximos_7 + data.filas.receber.proximos_7;
  const p = data.pendencias; const pendN = p.a_revisar + p.sem_conta + p.favorecido_sem_dado;
  const aprov = t && data.aprovacoes ? data.aprovacoes.dados_pagamento + data.aprovacoes.categorias : 0;
  const c = data.competencia;
  return (
    <div className="space-y-6">
      {aprov > 0 && data.aprovacoes && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-primary/40 bg-card px-4 py-3">
          <ShieldCheck aria-hidden className="h-5 w-5 text-primary" />
          <p className="flex-1 text-sm">
            {data.aprovacoes.dados_pagamento > 0 && <><N>{data.aprovacoes.dados_pagamento}</N> {plural(data.aprovacoes.dados_pagamento, "dado de pagamento a confirmar", "dados de pagamento a confirmar")}</>}
            {data.aprovacoes.dados_pagamento > 0 && data.aprovacoes.categorias > 0 && " e "}
            {data.aprovacoes.categorias > 0 && <><N>{data.aprovacoes.categorias}</N> {plural(data.aprovacoes.categorias, "categoria nova", "categorias novas")}</>}.
          </p>
          <Button size="sm" onClick={onRevisar}>Revisar</Button>
        </div>
      )}
      <Cartao titulo="Exige você agora" destaque={exigeN > 0} acao={exigeN > 0 ? <span className="rounded-full bg-primary px-2 py-0.5 font-sans text-xs font-medium tabular-nums text-primary-foreground">{exigeN}</span> : undefined}>
        {exigeN === 0 ? <Vazio titulo="Nada vencido. Tudo em dia." texto="O que vencer hoje ou estiver atrasado aparece aqui primeiro." /> : (
          <div className="flex flex-col gap-6 md:flex-row">
            <Fila nome="A pagar" fila={data.filas.pagar} totais={t} onAbrir={() => onAbrir({ aba: "pagar" })} />
            <Fila nome="A receber" fila={data.filas.receber} totais={t} onAbrir={() => onAbrir({ aba: "receber" })} />
          </div>
        )}
      </Cartao>
      <div className="grid gap-6 md:grid-cols-3">
        <Cartao titulo="Próximos 7 dias">
          <div className="space-y-1 text-sm">
            {(["pagar", "receber"] as const).map((f) => { const n = data.filas[f].proximos_7; const s = t ? data.filas[f].somas?.proximos_7 : null; return (
              <button key={f} type="button" className="flex min-h-11 w-full items-center justify-between rounded-md px-2 hover:bg-muted" onClick={() => onAbrir({ aba: f, grupo: "proximos_7" })}>
                <span>{f === "pagar" ? "A pagar" : "A receber"}</span><span className="text-ink-secondary">{s != null ? <N>{sinal(f === "pagar" ? -Number(s) : Number(s))}</N> : <><N>{n}</N> {plural(n, "item", "itens")}</>}</span>
              </button>); })}
            {prox === 0 && <p className="px-2 text-ink-secondary">Semana tranquila.</p>}
          </div>
        </Cartao>
        <Cartao titulo="Para arrumar" destaque={pendN > 0}>
          {pendN === 0 ? <p className="text-sm text-ink-secondary">Nada para arrumar. Tudo classificado.</p> : (
            <div className="space-y-1 text-sm">
              {([["revisar", "A revisar", p.a_revisar], ["sem_conta", "Sem conta definida", p.sem_conta], ["sem_dado", "Favorecido sem dado de pagamento", p.favorecido_sem_dado]] as const).filter(([, , n]) => n > 0).map(([k, rot, n]) => (
                <button key={k} type="button" className="flex min-h-11 w-full items-center justify-between rounded-md px-2 hover:bg-muted" onClick={() => onAbrir({ aba: "pagar", filtro: k })}>
                  <span className="flex items-center gap-2"><AlertCircle aria-hidden className="h-4 w-4 text-ambar" />{rot}</span><N>{n}</N>
                </button>
              ))}
            </div>
          )}
        </Cartao>
        <Cartao titulo="Extrato do mês">
          <p className="text-sm"><N>{data.realizados_mes}</N> {plural(data.realizados_mes, "movimento realizado", "movimentos realizados")}</p>
          {t && <dl className="mt-3 grid grid-cols-2 gap-3 text-sm"><div><dt className="type-label">Entrou</dt><dd className="font-sans tabular-nums">{brl(Number(data.entradas_mes ?? 0))}</dd></div><div><dt className="type-label">Saiu</dt><dd className="font-sans tabular-nums">−{brl(Number(data.saidas_mes ?? 0))}</dd></div></dl>}
          <Button variant="link" className="h-11 px-0" onClick={() => onAbrir({ aba: "extrato" })}>Abrir Extrato<ArrowRight className="ml-1 h-4 w-4" /></Button>
        </Cartao>
      </div>
      {t && c && (
        <>
          <Cartao titulo="Resultado do mês">
            <dl className="grid gap-4 sm:grid-cols-4">
              {([["Entradas", c.entradas], ["Saídas", -c.saidas], ["Resultado", c.entradas - c.saidas], ["Diferença para o mês anterior", c.entradas - c.saidas - c.resultado_anterior]] as const).map(([k, v]) => (
                <div key={k}><dt className="type-label">{k}</dt><dd className="mt-1 font-sans text-xl font-semibold tabular-nums">{sinal(Number(v))}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-ink-secondary">Por competência: cada lançamento conta no mês a que se refere, pago ou não. Transferências entre contas e cancelados não entram no resultado.</p>
          </Cartao>
          <div className="grid gap-6 md:grid-cols-3">
            <Cartao titulo="Por empresa"><Linhas itens={(data.por_empresa ?? []).map((e) => ({ chave: e.nome, nome: e.nome, valor: e.entradas - e.saidas }))} /></Cartao>
            <Cartao titulo="Por projeto"><Linhas itens={(data.por_projeto ?? []).map((e) => ({ chave: e.id, nome: <>{e.nome}{e.cliente && <span className="text-ink-secondary"> · {e.cliente}</span>}</>, valor: e.entradas - e.saidas }))} /></Cartao>
            <Cartao titulo="Por categoria"><Linhas itens={(data.por_categoria ?? []).map((e) => ({ chave: `${e.id}${e.tipo}`, nome: e.nome, valor: e.tipo === "saida" ? -e.valor : e.valor }))} /></Cartao>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Cartao titulo="Fluxo de caixa">
              <dl className="grid grid-cols-3 gap-3 text-sm">
                {([["Início do mês", data.saldo_inicio_mes], ["Hoje", data.saldo_hoje], ["Previsto no fim do mês", data.previsto_fim_mes]] as const).map(([k, v]) => <div key={k}><dt className="type-label">{k}</dt><dd className="mt-1 font-sans text-lg font-semibold tabular-nums">{sinal(Number(v ?? 0))}</dd></div>)}
              </dl>
            </Cartao>
            <Cartao titulo="Atrasos">
              <div className="space-y-2 text-sm">
                {(["pagar", "receber"] as const).map((f) => { const a = data.atrasos?.[f]; return (
                  <div key={f} className="flex justify-between gap-3"><span>{f === "pagar" ? "A pagar" : "A receber"}{a?.mais_antigo && <span className="text-ink-secondary"> · desde {dataBR(a.mais_antigo)}</span>}</span>
                    <span className="text-right">{a && a.contagem > 0 ? <><N>{a.contagem}</N> · <N>{brl(Number(a.soma))}</N></> : <span className="text-ink-secondary">Em dia</span>}</span></div>); })}
              </div>
            </Cartao>
          </div>
        </>
      )}
    </div>
  );
}
