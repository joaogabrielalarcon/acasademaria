import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Sprout } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { brl } from "@/lib/caixa-format";
import type { CaixaAba, CaixaConta, CaixaGrupo, CaixaGrupoResumo, CaixaLinha } from "@/services/caixa-v2";
import { CAIXA_GRID, CaixaLinhaItem, type CaixaLinhaAcoes } from "./CaixaLinhaItem";

type Coluna = "data" | "favorecido" | "centro" | "conta" | "valor";
export interface Ordem { col: Coluna; dir: 1 | -1 }

const TITULOS: Record<CaixaGrupo, string> = { vencidos: "Vencidos", hoje: "Hoje", proximos_7: "Próximos 7 dias", depois: "Depois", realizados: "Realizados" };

function ordenar(rows: CaixaLinha[], o: Ordem | null, aba: CaixaAba) {
  if (!o) return rows;
  const key = (r: CaixaLinha): string | number => o.col === "valor" ? (r.tipo === "saida" ? -r.valor : r.valor) : o.col === "favorecido" ? (r.favorecido ?? r.descricao).toLowerCase() : o.col === "centro" ? (r.centro_custo ?? "").toLowerCase() : o.col === "conta" ? (r.conta ?? "").toLowerCase() : ((aba === "extrato" ? r.data_pagamento : r.data_vencimento) ?? "");
  return [...rows].sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * o.dir);
}

export function CaixaCabecalho({ aba, ordem, onOrdem }: { aba: CaixaAba; ordem: Ordem | null; onOrdem: (o: Ordem) => void }) {
  const th = (col: Coluna, rotulo: string, right = false) => (
    <button type="button" onClick={() => onOrdem({ col, dir: ordem?.col === col && ordem.dir === 1 ? -1 : 1 })} className={cn("type-label flex items-center gap-1 hover:text-foreground", right && "justify-end")}>
      {rotulo}{ordem?.col === col && (ordem.dir === 1 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
    </button>
  );
  return (
    <div className={cn("hidden items-center gap-x-3 px-3 pb-2 md:grid", CAIXA_GRID)}>
      <span />{th("data", aba === "extrato" ? "Pagamento" : "Vencimento")}{th("favorecido", "Favorecido")}{th("centro", "Centro de custo")}{th("conta", "Pagar pela")}{th("valor", "Valor", true)}
      <span className="type-label">{aba === "extrato" ? "" : "Copiar"}</span><span /><span /><span />
    </div>
  );
}

export interface GrupoProps {
  aba: CaixaAba; linhas: CaixaLinha[]; resumo: CaixaGrupoResumo[]; totais: boolean; contas: CaixaConta[]; acoes: CaixaLinhaAcoes; hoje: string;
  selecionadas: Set<string>; onSelecionar: (id: string, v: boolean) => void; ordem: Ordem | null; onOrdem: (o: Ordem) => void;
}

function Secao({ grupo, linhas, resumo, totais, ...rest }: Omit<GrupoProps, "linhas" | "resumo"> & { grupo: CaixaGrupo; linhas: CaixaLinha[]; resumo?: CaixaGrupoResumo }) {
  const [fechado, setFechado] = useState(false);
  const [aberta, setAberta] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const n = resumo?.contagem ?? linhas.length;
  const rows = ordenar(linhas, rest.ordem, rest.aba);
  if (n === 0) return null;
  return (
    <section className="space-y-1">
      <button type="button" onClick={() => setFechado((v) => !v)} aria-expanded={!fechado} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left">
        <span className="flex items-center gap-2">
          <ChevronDown className={cn("h-4 w-4 text-ink-secondary transition-transform", fechado && "-rotate-90")} />
          <span className={cn("font-medium", grupo === "vencidos" && "text-carmim")}>{TITULOS[grupo]}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 font-sans text-xs tabular-nums text-ink-secondary">{n}</span>
        </span>
        <span className="font-sans text-sm tabular-nums text-ink-secondary">{totais && resumo?.soma != null ? brl(Number(resumo.soma)) : `${n} ${n === 1 ? "lançamento" : "lançamentos"}`}</span>
      </button>
      {!fechado && (
        <div>
          {rows.map((l, i) => (
            <motion.div key={l.id} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.04, duration: 0.18 }}>
              <CaixaLinhaItem linha={l} aba={rest.aba} hoje={rest.hoje} contas={rest.contas} acoes={rest.acoes} selecionada={rest.selecionadas.has(l.id)} onSelecionar={(v) => rest.onSelecionar(l.id, v)} aberta={aberta === l.id} onAbrir={() => setAberta((c) => (c === l.id ? null : l.id))} />
            </motion.div>
          ))}
          {linhas.length < n && <p className="px-3 py-2 text-xs text-ink-secondary">Mostrando {linhas.length} de {n}. Carregue mais abaixo.</p>}
        </div>
      )}
    </section>
  );
}

export function Vazio({ titulo, texto }: { titulo: string; texto: string }) {
  return <div className="flex flex-col items-center gap-2 py-10 text-center"><Sprout className="h-8 w-8 text-ink-secondary" aria-hidden /><p className="font-display text-xl">{titulo}</p><p className="max-w-sm text-sm text-ink-secondary">{texto}</p></div>;
}

export function CaixaGrupos(props: GrupoProps) {
  const { aba, linhas, resumo, totais } = props;
  const por = useMemo(() => { const m = new Map<CaixaGrupo, CaixaLinha[]>(); for (const l of linhas) m.set(l.grupo, [...(m.get(l.grupo) ?? []), l]); return m; }, [linhas]);
  const r = (g: CaixaGrupo) => resumo.find((x) => x.grupo === g);
  const sec = (g: CaixaGrupo) => <Secao {...props} key={g} grupo={g} linhas={por.get(g) ?? []} resumo={r(g)} totais={totais} />;
  if (aba === "extrato") {
    return <div className="rounded-lg bg-card py-3 shadow-e2"><CaixaCabecalho aba={aba} ordem={props.ordem} onOrdem={props.onOrdem} />{linhas.length ? sec("realizados") : <Vazio titulo="Nada pago neste mês ainda." texto="Quando uma baixa for registrada, ela aparece aqui." />}</div>;
  }
  const exigeN = (r("vencidos")?.contagem ?? 0) + (r("hoje")?.contagem ?? 0);
  const proxN = (r("proximos_7")?.contagem ?? 0) + (r("depois")?.contagem ?? 0);
  return (
    <div className="space-y-8">
      <div className="card-filete rounded-lg bg-card py-4 pl-2 shadow-e2">
        <div className="flex items-center gap-2 px-4 pb-2"><h2 className="font-display text-2xl">Exige você agora</h2>{exigeN > 0 && <span className="rounded-full bg-primary px-2 py-0.5 font-sans text-xs font-medium tabular-nums text-primary-foreground">{exigeN}</span>}</div>
        {exigeN === 0 ? <Vazio titulo="Nada vencido. Tudo em dia." texto="O que vencer hoje ou estiver atrasado aparece aqui primeiro." /> : <><CaixaCabecalho aba={aba} ordem={props.ordem} onOrdem={props.onOrdem} />{sec("vencidos")}{sec("hoje")}</>}
      </div>
      <div className="card-filete card-filete-muted rounded-lg bg-card py-4 pl-2 shadow-e2">
        <div className="flex items-center gap-2 px-4 pb-2"><h2 className="font-display text-2xl">Próximos vencimentos</h2><span className="rounded-full bg-muted px-2 py-0.5 font-sans text-xs tabular-nums text-ink-secondary">{proxN}</span></div>
        {proxN === 0 ? <Vazio titulo="Nada programado por enquanto." texto={aba === "pagar" ? "Use Lançar para registrar contas que ainda vão vencer." : "Lance os recebimentos previstos para acompanhar aqui."} /> : <>{sec("proximos_7")}{sec("depois")}</>}
      </div>
    </div>
  );
}
