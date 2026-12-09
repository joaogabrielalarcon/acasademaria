import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Download, MoreHorizontal, Plus, Search, Upload, X } from "lucide-react";
import { useAuth, useUserRoles } from "@/hooks/useAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Chip } from "@/components/primitives/Chip";
import { CashForm } from "@/components/financeiro/cash-form";
import { CashImport } from "@/components/financeiro/cash-import";
import { CaixaGrupos, type Ordem } from "@/components/caixa/CaixaGrupos";
import { CaixaBaixaDialog, type CaixaBaixaDados } from "@/components/caixa/CaixaBaixaDialog";
import type { CaixaLinhaAcoes } from "@/components/caixa/CaixaLinhaItem";
import { CaixaSaldos } from "@/components/caixa/caixa-saldos";
import { CaixaFiltrosPainel } from "@/components/caixa/caixa-filtros";
import { CaixaErro, CaixaPrimeiroUso, CaixaSemPermissao, CaixaSemResultado } from "@/components/caixa/caixa-estados";
import type { DestinoResumo } from "@/components/caixa/caixa-resumo";
import { caixaCatalogos, caixaDetalhe, caixaLista, caixaResumo, type CaixaAba, type CaixaCriterioData, type CaixaFiltros, type CaixaLinha, type CaixaOrdemCampo, type CaixaPagina, type CaixaResumo } from "@/services/caixa-v2";
import { exportCash, operateCash, type CashRow } from "@/services/caixa";
import { uploadFinancialReceipt } from "@/services/financeiro-comprovantes";
import { hojeSP, plural } from "@/lib/caixa-format";
import { canOperateFinance, canViewFinancialTotals } from "../../supabase/functions/_shared/operations/financeiro-policy";
import { toast } from "sonner";

const CaixaResumoAba = lazy(() => import("@/components/caixa/caixa-resumo").then((m) => ({ default: m.CaixaResumoAba })));
const CaixaExtrato = lazy(() => import("@/components/caixa/caixa-extrato").then((m) => ({ default: m.CaixaExtrato })));

type Aba = CaixaAba | "resumo";
type Lista = InfiniteData<CaixaPagina, CaixaPagina["cursor"]>;
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const N = ({ children }: { children: React.ReactNode }) => <span className="font-sans tabular-nums">{children}</span>;
const ABAS: Array<[Aba, string]> = [["resumo", "Resumo"], ["pagar", "A pagar"], ["receber", "A receber"], ["extrato", "Extrato"]];
const CHAVES_FILTRO = ["q", "conta", "categoria", "area", "projeto", "revisar", "sem_conta", "sem_dado", "criterio", "grupo"] as const;

function addMes(mes: string, d: number) { const [y, m] = mes.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1 + d, 1)); return t.toISOString().slice(0, 7); }

/** Sentence of the day: counts only, never values. */
function Frase({ r }: { r: CaixaResumo | null | undefined }) {
  if (!r) return <Skeleton className="h-9 w-2/3" />;
  const vp = r.filas.pagar.vencidos, hp = r.filas.pagar.hoje, vr = r.filas.receber.vencidos, hr = r.filas.receber.hoje;
  const sem = r.filas.pagar.proximos_7 + r.filas.receber.proximos_7;
  const partes: React.ReactNode[] = [];
  if (vp) partes.push(<span key="vp"><N>{vp}</N> {plural(vp, "conta vencida", "contas vencidas")}</span>);
  if (hp) partes.push(<span key="hp"><N>{hp}</N> {plural(hp, "conta vence hoje", "contas vencem hoje")}</span>);
  if (vr + hr) partes.push(<span key="r"><N>{vr + hr}</N> {plural(vr + hr, "recebimento para cobrar", "recebimentos para cobrar")}</span>);
  return (
    <>
      <p className="font-display text-2xl leading-snug md:text-[28px]">
        {partes.length ? <>{partes.reduce<React.ReactNode[]>((acc, p, i) => (i ? [...acc, i === partes.length - 1 ? " e " : ", ", p] : [p]), [])}. {sem ? <>Mais <N>{sem}</N> nos próximos 7 dias.</> : "O resto da semana está em dia."}</> : sem ? <>Nada vencido. <N>{sem}</N> {plural(sem, "vence", "vencem")} nos próximos 7 dias.</> : "Nada vencido e nada para esta semana."}
      </p>
      <p className="text-sm text-ink-secondary">Comece pelo que exige você agora; o resto pode esperar.</p>
    </>
  );
}

export default function Caixa() {
  const { user } = useAuth(); const roles = useUserRoles(user?.id); const nomes = roles.data?.map((r) => r.role) ?? [];
  const totais = canViewFinancialTotals(nomes), permitido = canOperateFinance(nomes), admin = nomes.includes("admin");
  const qc = useQueryClient(); const [sp, setSp] = useSearchParams(); const hoje = hojeSP();
  const aba = ((sp.get("aba") as Aba) || "resumo"); const mes = sp.get("mes") || hoje.slice(0, 7);
  const setParam = useCallback((k: string, v: string | null) => setSp((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true }), [setSp]);
  const [busca, setBusca] = useState(sp.get("q") ?? "");
  useEffect(() => { const t = setTimeout(() => setParam("q", busca.trim() || null), 250); return () => clearTimeout(t); }, [busca, setParam]);
  const ordemParam = sp.get("ordem"); const ordem: Ordem | null = ordemParam ? { col: ordemParam.split(":")[0] as Ordem["col"], dir: ordemParam.endsWith(":desc") ? -1 : 1 } : null;
  const filtros: CaixaFiltros = useMemo(() => ({
    busca: sp.get("q") || undefined, conta_id: sp.get("conta") || undefined, categoria_id: sp.get("categoria") || undefined, area_id: sp.get("area") || undefined,
    projeto_id: sp.get("projeto") || undefined, revisar: sp.get("revisar") === "1" || undefined, sem_conta: sp.get("sem_conta") === "1" || undefined, sem_dado: sp.get("sem_dado") === "1" || undefined,
  }), [sp]);
  const listaAba: CaixaAba = aba === "resumo" ? "pagar" : aba;
  const filtrosLista: CaixaFiltros = useMemo(() => listaAba === "extrato"
    ? { ...filtros, sem_conta: undefined, sem_dado: undefined, mes: `${mes}-01`, criterio_data: (sp.get("criterio") as CaixaCriterioData) || undefined, incluir_cancelados: sp.get("cancelados") === "1" || undefined }
    : { ...filtros, ...(sp.get("grupo") ? { grupo: sp.get("grupo") } : {}), ordem: ordem ? { campo: (ordem.col === "data" ? "data" : ordem.col) as CaixaOrdemCampo, dir: ordem.dir === 1 ? "asc" : "desc" } : undefined } as CaixaFiltros,
  [filtros, listaAba, mes, sp, ordemParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const catalogos = useQuery({ queryKey: ["caixa", "catalogos"], queryFn: caixaCatalogos, staleTime: 600_000, enabled: permitido });
  const contasAtivas = useMemo(() => (catalogos.data?.contas ?? []).filter((c) => c.ativo), [catalogos.data]);
  const resumoMes = aba === "resumo" ? mes : hoje.slice(0, 7);
  const resumo = useQuery({ queryKey: ["caixa", "resumo", resumoMes], queryFn: () => caixaResumo(`${resumoMes}-01`), enabled: permitido, placeholderData: keepPreviousData, staleTime: 30_000 });
  const lista = useInfiniteQuery({
    queryKey: ["caixa", "lista", listaAba, filtrosLista], initialPageParam: null as CaixaPagina["cursor"],
    queryFn: ({ pageParam }) => caixaLista(listaAba, filtrosLista, pageParam), getNextPageParam: (p) => p.cursor,
    placeholderData: keepPreviousData, enabled: permitido && aba !== "resumo",
  });
  const linhas = useMemo(() => lista.data?.pages.flatMap((p) => p.linhas) ?? [], [lista.data]);
  const saldosDia = useMemo(() => Object.assign({}, ...(lista.data?.pages.map((p) => p.saldos_dia ?? {}) ?? [])), [lista.data]);
  const grupos = lista.data?.pages[0]?.grupos ?? [];
  const totaisVisiveis = totais && (lista.data?.pages[0]?.totais_visiveis ?? false);
  const contador = (a: Aba) => { const f = resumo.data?.filas; if (!f) return undefined; return a === "pagar" ? f.pagar.vencidos + f.pagar.hoje : a === "receber" ? f.receber.vencidos + f.receber.hoje : undefined; };

  const [ocultar, setOcultar] = useState(() => localStorage.getItem("caixa:ocultar") === "1");
  const alternarOcultar = () => { const v = !ocultar; setOcultar(v); localStorage.setItem("caixa:ocultar", v ? "1" : "0"); };

  const [sel, setSel] = useState<Set<string>>(new Set());
  useEffect(() => { setSel(new Set()); }, [aba, filtrosLista]);
  const [form, setForm] = useState<{ mode: "create" | "edit" | "duplicate" | "transfer"; row?: CashRow } | null>(null);
  const [importar, setImportar] = useState(false); const [pagar, setPagar] = useState<CaixaLinha[]>([]); const [cancelar, setCancelar] = useState<CaixaLinha[]>([]); const [motivo, setMotivo] = useState("");
  const anexoRef = useRef<HTMLInputElement>(null); const [anexoAlvo, setAnexoAlvo] = useState<CaixaLinha | null>(null);

  const invalidar = useCallback(() => { void qc.invalidateQueries({ queryKey: ["caixa", "lista"] }); void qc.invalidateQueries({ queryKey: ["caixa", "detalhe"] }); void qc.invalidateQueries({ queryKey: ["caixa", "resumo"] }); }, [qc]);
  /** Optimistic: drop rows from every cached list, restore on failure. */
  const otimista = useCallback(async (ids: string[], tarefa: () => Promise<unknown>, ok: string, alterar?: (l: CaixaLinha) => CaixaLinha) => {
    const snap = qc.getQueriesData<Lista>({ queryKey: ["caixa", "lista"] });
    qc.setQueriesData<Lista>({ queryKey: ["caixa", "lista"] }, (d) => d && ({ ...d, pages: d.pages.map((p, i) => {
      const fora = p.linhas.filter((l) => ids.includes(l.id));
      const linhasNovas = alterar ? p.linhas.map((l) => (ids.includes(l.id) ? alterar(l) : l)) : p.linhas.filter((l) => !ids.includes(l.id));
      const gruposNovos = alterar || i > 0 ? p.grupos : p.grupos.map((g) => ({ ...g, contagem: Math.max(0, g.contagem - d.pages.flatMap((x) => x.linhas).filter((l) => ids.includes(l.id) && l.grupo === g.grupo).length) }));
      void fora; return { ...p, linhas: linhasNovas, grupos: gruposNovos };
    }) }));
    try { await tarefa(); toast.success(ok); } catch (e) { snap.forEach(([k, v]) => qc.setQueryData(k, v)); toast.error(e instanceof Error ? e.message : "Não foi possível salvar. Nada foi alterado."); } finally { invalidar(); }
  }, [qc, invalidar]);

  const abrirForm = useCallback(async (mode: "edit" | "duplicate", l: CaixaLinha) => {
    try { const d = await qc.fetchQuery({ queryKey: ["caixa", "detalhe", l.id], queryFn: () => caixaDetalhe(l.id) }); if (d) setForm({ mode, row: d.lancamento as unknown as CashRow }); }
    catch { toast.error("Não foi possível abrir o lançamento."); }
  }, [qc]);
  const acoes: CaixaLinhaAcoes = {
    pay: setPagar, cancel: (r) => { setCancelar(r); setMotivo(""); }, edit: (l) => abrirForm("edit", l), duplicate: (l) => abrirForm("duplicate", l),
    attach: (l) => { setAnexoAlvo(l); anexoRef.current?.click(); },
    setConta: (l, contaId) => { const nome = contasAtivas.find((c) => c.id === contaId)?.nome ?? null; void otimista([l.id], () => operateCash("salvar", { id: l.id, conta_id: contaId }), "Conta definida.", (x) => ({ ...x, conta: nome })); },
  };
  const contaPadrao = useCallback((l: CaixaLinha) => contasAtivas.find((c) => c.nome === l.conta)?.id ?? "", [contasAtivas]);
  const darBaixa = (d: CaixaBaixaDados) => {
    const rows = pagar; setPagar([]);
    void otimista(rows.map((r) => r.id), async () => {
      if (d.forma_pagamento || d.documento) for (const r of rows) await operateCash("salvar", { id: r.id, ...(d.forma_pagamento ? { forma_pagamento: d.forma_pagamento } : {}), ...(d.documento ? { documento: d.documento } : {}) });
      const payload: Record<string, unknown> = { data_pagamento: d.data_pagamento, conta_id: d.conta_id };
      if (d.valor !== undefined) payload.valor = d.valor; if (d.novo_vencimento_restante) payload.novo_vencimento_restante = d.novo_vencimento_restante;
      if (d.comprovante) payload.comprovante_path = await uploadFinancialReceipt(d.comprovante);
      await operateCash("baixar", payload, rows.map((r) => r.id));
    }, rows.length > 1 ? `Baixa registrada em ${rows.length} lançamentos.` : "Baixa registrada.");
  };


  const abrirDestino = (d: DestinoResumo) => setSp(() => {
    const n = new URLSearchParams(); n.set("aba", d.aba);
    if (d.aba === "extrato") n.set("mes", mes); if (d.filtro) n.set(d.filtro, "1"); if (d.grupo) n.set("grupo", d.grupo); return n;
  });
  const limparFiltros = () => { setBusca(""); setSp((p) => { const n = new URLSearchParams(p); for (const k of CHAVES_FILTRO) n.delete(k); n.delete("cancelados"); return n; }, { replace: true }); };

  if (roles.isLoading) return <AppLayout><div className="space-y-4 py-6"><Skeleton className="h-10 w-48" /><Skeleton className="h-64 w-full" /></div></AppLayout>;
  if (!permitido) return <AppLayout><main className="py-6"><h1 className="font-display text-4xl">Caixa</h1><CaixaSemPermissao /></main></AppLayout>;

  const [y, m] = mes.split("-").map(Number);
  const nomeDe = (k: string, id: string) => k === "conta" ? catalogos.data?.contas.find((c) => c.id === id)?.nome : k === "categoria" ? catalogos.data?.categorias.find((c) => c.id === id)?.nome : k === "area" ? catalogos.data?.areas.find((c) => c.id === id)?.nome : catalogos.data?.projetos.find((c) => c.id === id)?.titulo;
  const chips: Array<[string, string]> = [];
  if (aba !== "resumo") {
    for (const k of ["conta", "categoria", "area", "projeto"]) { const id = sp.get(k); if (id) chips.push([k, nomeDe(k, id) ?? "Filtro"]); }
    if (sp.get("revisar")) chips.push(["revisar", "A revisar"]);
    if (sp.get("sem_conta") && aba !== "extrato") chips.push(["sem_conta", "Sem conta definida"]);
    if (sp.get("sem_dado") && aba === "pagar") chips.push(["sem_dado", "Sem dado de pagamento"]);
    if (sp.get("grupo") && aba !== "extrato") chips.push(["grupo", "Próximos 7 dias"]);
    if (sp.get("criterio") && aba === "extrato") chips.push(["criterio", sp.get("criterio") === "vencimento" ? "Por vencimento" : "Por competência"]);
  }
  const temFiltro = chips.length > 0 || Boolean(sp.get("q"));
  const sel1 = linhas.filter((l) => sel.has(l.id));
  const empresas = totais ? resumo.data?.saldo_por_empresa ?? [] : [];
  const vazioTotal = resumo.data && resumo.data.realizados_mes === 0 && (["pagar", "receber"] as const).every((f) => { const x = resumo.data!.filas[f]; return x.vencidos + x.hoje + x.proximos_7 === 0; });
  const mostrarMes = aba === "resumo" || aba === "extrato";

  return (
    <AppLayout>
      <TooltipProvider delayDuration={200}>
      <main className="space-y-8 py-6 pb-28">
        <header className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-4xl font-semibold">Caixa</h1>
            <div className="flex flex-wrap items-center gap-2">
              {mostrarMes && (
                <div className="flex items-center rounded-md border border-border bg-card">
                  <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Mês anterior" onClick={() => setParam("mes", addMes(mes, -1))}><ChevronLeft className="h-4 w-4" /></Button>
                  <span className="min-w-32 text-center text-sm capitalize">{MESES[m - 1]} <N>{y}</N></span>
                  <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Próximo mês" onClick={() => setParam("mes", addMes(mes, 1))}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              )}
              <Button className="h-11" onClick={() => setForm({ mode: "create" })}><Plus className="mr-2 h-4 w-4" />Lançar</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Mais opções do Caixa"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={async () => { try { await exportCash({ month: mes, basis: "pagamento", account: filtros.conta_id, category: filtros.categoria_id, area: filtros.area_id, project: filtros.projeto_id }); toast.success("Planilha exportada."); } catch { toast.error("Não foi possível exportar."); } }}><Download className="mr-2 h-4 w-4" />Exportar planilha</DropdownMenuItem>
                  {admin && <DropdownMenuItem onSelect={() => setImportar(true)}><Upload className="mr-2 h-4 w-4" />Importar</DropdownMenuItem>}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="max-w-3xl space-y-1">{resumo.error && !resumo.data ? null : <Frase r={resumo.data} />}</div>
          {totais && empresas.length > 0 && (aba === "resumo"
            ? <CaixaSaldos empresas={empresas} ocultar={ocultar} onOcultar={alternarOcultar} />
            : <CaixaSaldos empresas={empresas} ocultar={ocultar} onOcultar={alternarOcultar} compacto />)}
        </header>

        <Tabs value={aba} onValueChange={(v) => setSp((p) => { const n = new URLSearchParams(p); if (v === "resumo") n.delete("aba"); else n.set("aba", v); n.delete("grupo"); n.delete("ordem"); return n; }, { replace: true })}>
          <TabsList className="h-auto justify-start gap-1 bg-transparent p-0">
            {ABAS.map(([v, t]) => { const n = contador(v); return <TabsTrigger key={v} value={v} className="min-h-11 gap-2 data-[state=active]:bg-card data-[state=active]:shadow-e1">{t}{n ? <span className="rounded-full bg-primary px-1.5 font-sans text-xs tabular-nums text-primary-foreground">{n}</span> : null}</TabsTrigger>; })}
          </TabsList>
        </Tabs>

        {aba !== "resumo" && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-field" /><Input aria-label="Buscar no Caixa" className="h-11 pl-9" placeholder="Buscar descrição, favorecido, projeto" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
            <CaixaFiltrosPainel aba={listaAba} valor={(k) => sp.get(k)} setParam={setParam} catalogos={catalogos.data} ativos={chips.length} />
            {aba === "extrato" && <label className="flex min-h-11 items-center gap-2 text-sm"><Switch checked={sp.get("cancelados") === "1"} onCheckedChange={(v) => setParam("cancelados", v ? "1" : null)} />Mostrar cancelados</label>}
            {chips.map(([k, t]) => <Chip key={k} variant="outline" onClick={() => setParam(k, null)} aria-label={`Remover filtro ${t}`}>{t}<X className="h-3 w-3" /></Chip>)}
            {temFiltro && <Button variant="link" className="h-11" onClick={limparFiltros}>Limpar filtros</Button>}
          </div>
        )}

        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        {aba === "resumo" ? (
          resumo.isLoading && !resumo.data ? <div className="space-y-3"><Skeleton className="h-48 w-full" /><Skeleton className="h-32 w-full" /></div>
          : resumo.error && !resumo.data ? <CaixaErro onTentar={() => resumo.refetch()} />
          : resumo.data ? (vazioTotal ? <CaixaPrimeiroUso onLancar={() => setForm({ mode: "create" })} onImportar={admin ? () => setImportar(true) : undefined} />
            : <div className={resumo.isPlaceholderData ? "opacity-70 transition-opacity" : "transition-opacity"}><CaixaResumoAba data={resumo.data} totais={totais} onAbrir={abrirDestino} onRevisar={() => toast.info("A tela de Aprovações chega numa próxima etapa. Por enquanto, confirme pelo Meu Dia.")} /></div>)
          : null
        ) : lista.isLoading && !lista.data ? (
          <div className="space-y-3"><Skeleton className="h-48 w-full" /><Skeleton className="h-32 w-full" /></div>
        ) : lista.error && !lista.data ? <CaixaErro onTentar={() => lista.refetch()} />
        : temFiltro && linhas.length === 0 ? <CaixaSemResultado onLimpar={limparFiltros} />
        : (
          <div className={lista.isPlaceholderData ? "opacity-70 transition-opacity" : "transition-opacity"}>
            {listaAba === "extrato"
              ? <CaixaExtrato linhas={linhas} saldosDia={saldosDia} totais={totaisVisiveis} contas={contasAtivas} acoes={acoes} hoje={hoje} selecionadas={sel} onSelecionar={(id, v) => setSel((s) => { const n = new Set(s); if (v) n.add(id); else n.delete(id); return n; })} />
              : <CaixaGrupos aba={listaAba} linhas={linhas} resumo={grupos} totais={totaisVisiveis} contas={contasAtivas} acoes={acoes} hoje={hoje} selecionadas={sel} ordem={ordem} onOrdem={(o) => setParam("ordem", `${o.col}:${o.dir === 1 ? "asc" : "desc"}`)} onSelecionar={(id, v) => setSel((s) => { const n = new Set(s); if (v) n.add(id); else n.delete(id); return n; })} />}
            {lista.hasNextPage && <div className="flex justify-center pt-6"><Button variant="outline" className="h-11" disabled={lista.isFetchingNextPage} onClick={() => lista.fetchNextPage()}>{lista.isFetchingNextPage ? "Carregando..." : "Carregar mais 50"}</Button></div>}
          </div>
        )}
        </Suspense>

        {sel1.length > 0 && (
          <div className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-e3" role="region" aria-label="Ações em lote">
            <span className="text-sm"><N>{sel1.length}</N> {plural(sel1.length, "selecionado", "selecionados")}</span>
            {listaAba !== "extrato" && <Button onClick={() => setPagar(sel1.filter((l) => l.status === "previsto"))}>{listaAba === "receber" ? "Receber" : "Dar baixa"}</Button>}
            <Button variant="outline" onClick={() => { setCancelar(sel1); setMotivo(""); }}>Cancelar</Button>
            <Button variant="ghost" onClick={() => setSel(new Set())}>Limpar</Button>
          </div>
        )}
      </main>
      </TooltipProvider>

      <input ref={anexoRef} type="file" hidden accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => {
        const f = e.target.files?.[0]; const alvo = anexoAlvo; e.target.value = ""; if (!f || !alvo) return;
        void otimista([alvo.id], async () => { const path = await uploadFinancialReceipt(f); await operateCash("salvar", { id: alvo.id, comprovante_path: path }); }, "Comprovante anexado.", (x) => ({ ...x, tem_anexo: true }));
      }} />
      <CashForm open={Boolean(form)} mode={form?.mode} row={form?.row} onClose={() => setForm(null)} onSaved={invalidar} />
      {admin && <CashImport open={importar} onClose={() => setImportar(false)} onSaved={invalidar} />}
      <CaixaBaixaDialog linhas={pagar} contas={contasAtivas} contaPadrao={contaPadrao} onClose={() => setPagar([])} onConfirm={darBaixa} />
      <Dialog open={cancelar.length > 0} onOpenChange={(o) => { if (!o) setCancelar([]); }}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display text-2xl">{cancelar.length > 1 ? `Cancelar ${cancelar.length} lançamentos` : "Cancelar lançamento"}</DialogTitle></DialogHeader>
          <p className="text-sm text-ink-secondary">O lançamento não é apagado: fica cancelado no histórico, com o motivo.</p>
          <div className="space-y-1.5"><Label htmlFor="cancel-motivo">Motivo</Label><Input id="cancel-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} /></div>
          <DialogFooter><Button variant="outline" onClick={() => setCancelar([])}>Voltar</Button><Button disabled={!motivo.trim()} title={!motivo.trim() ? "Informe o motivo" : undefined} onClick={() => { const rows = cancelar; setCancelar([]); setSel(new Set()); void otimista(rows.map((r) => r.id), () => operateCash("cancelar", {}, rows.map((r) => r.id), motivo), "Cancelamento registrado."); }}>Confirmar cancelamento</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

