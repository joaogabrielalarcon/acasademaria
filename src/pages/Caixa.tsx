import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { ArrowRightLeft, ChevronLeft, ChevronRight, Download, Eye, EyeOff, Layers, MoreHorizontal, Plus, Search, SlidersHorizontal, Upload, X } from "lucide-react";
import { useAuth, useUserRoles } from "@/hooks/useAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Chip } from "@/components/primitives/Chip";
import { CashForm } from "@/components/financeiro/cash-form";
import { CashImport } from "@/components/financeiro/cash-import";
import { CaixaGrupos, Vazio, type Ordem } from "@/components/caixa/CaixaGrupos";
import { CaixaBaixaDialog, type CaixaBaixaDados } from "@/components/caixa/CaixaBaixaDialog";
import type { CaixaLinhaAcoes } from "@/components/caixa/CaixaLinhaItem";
import { caixaCatalogos, caixaDetalhe, caixaLista, type CaixaAba, type CaixaFiltros, type CaixaLinha, type CaixaPagina } from "@/services/caixa-v2";
import { cashBalances, cashSummary, exportCash, operateCash, type CashRow } from "@/services/caixa";
import { uploadFinancialReceipt } from "@/services/financeiro-comprovantes";
import { brl, hojeSP, plural } from "@/lib/caixa-format";
import { canOperateFinance, canViewFinancialTotals } from "../../supabase/functions/_shared/operations/financeiro-policy";
import { toast } from "sonner";

type Aba = CaixaAba | "resumo";
type Lista = InfiniteData<CaixaPagina, CaixaPagina["cursor"]>;
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const N = ({ children }: { children: React.ReactNode }) => <span className="font-sans tabular-nums">{children}</span>;

function addMes(mes: string, d: number) { const [y, m] = mes.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1 + d, 1)); return t.toISOString().slice(0, 7); }

function Frase({ aba, grupos }: { aba: CaixaAba; grupos: CaixaPagina["grupos"] }) {
  const c = (g: string) => grupos.find((x) => x.grupo === g)?.contagem ?? 0;
  const venc = c("vencidos"), hoje = c("hoje"), sem = c("proximos_7");
  const coisa = aba === "pagar" ? ["conta", "contas"] : ["recebimento", "recebimentos"];
  if (aba === "extrato") { const n = c("realizados"); return <><p className="font-display text-2xl leading-snug md:text-[28px]">{n ? <><N>{n}</N> {plural(n, "movimento realizado", "movimentos realizados")} neste mês.</> : "Nenhum movimento realizado neste mês."}</p><p className="text-sm text-ink-secondary">Tudo o que foi pago ou recebido, do mais recente ao mais antigo.</p></>; }
  const partes: React.ReactNode[] = [];
  if (venc) partes.push(<span key="v"><N>{venc}</N> {plural(venc, `${coisa[0]} vencida`, `${coisa[1]} vencidas`).replace("recebimento vencida", "recebimento vencido").replace("recebimentos vencidas", "recebimentos vencidos")}</span>);
  if (hoje) partes.push(<span key="h">{venc ? "" : ""}<N>{hoje}</N> {plural(hoje, "vence hoje", "vencem hoje")}</span>);
  return (
    <>
      <p className="font-display text-2xl leading-snug md:text-[28px]">
        {partes.length ? <>{partes.reduce<React.ReactNode[]>((acc, p, i) => (i ? [...acc, " e ", p] : [p]), [])}. {sem ? <>Mais <N>{sem}</N> nos próximos 7 dias.</> : "O resto da semana está em dia."}</> : sem ? <>Nada vencido. <N>{sem}</N> {plural(sem, "vence", "vencem")} nos próximos 7 dias.</> : "Nada vencido e nada para esta semana."}
      </p>
      <p className="text-sm text-ink-secondary">{aba === "pagar" ? "Comece pelo que exige você agora; o resto pode esperar." : "Cobre primeiro o que já venceu."}</p>
    </>
  );
}

export default function Caixa() {
  const { user } = useAuth(); const roles = useUserRoles(user?.id); const nomes = roles.data?.map((r) => r.role) ?? [];
  const totais = canViewFinancialTotals(nomes), permitido = canOperateFinance(nomes), admin = nomes.includes("admin");
  const qc = useQueryClient(); const [sp, setSp] = useSearchParams(); const hoje = hojeSP();
  const aba = ((sp.get("aba") as Aba) || "pagar"); const mes = sp.get("mes") || hoje.slice(0, 7);
  const setParam = useCallback((k: string, v: string | null) => setSp((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true }), [setSp]);
  const [busca, setBusca] = useState(sp.get("q") ?? "");
  useEffect(() => { const t = setTimeout(() => setParam("q", busca.trim() || null), 250); return () => clearTimeout(t); }, [busca, setParam]);
  const filtros: CaixaFiltros = useMemo(() => ({ busca: sp.get("q") || undefined, conta_id: sp.get("conta") || undefined, categoria_id: sp.get("categoria") || undefined, area_id: sp.get("area") || undefined, projeto_id: sp.get("projeto") || undefined, revisar: sp.get("revisar") === "1" || undefined }), [sp]);
  const filtrosAba = useCallback((a: CaixaAba): CaixaFiltros => ({ ...filtros, mes: a === "extrato" ? `${mes}-01` : undefined }), [filtros, mes]);
  const listaAba: CaixaAba = aba === "resumo" ? "pagar" : aba;

  const catalogos = useQuery({ queryKey: ["caixa", "catalogos"], queryFn: caixaCatalogos, staleTime: 600_000, enabled: permitido });
  const contasAtivas = useMemo(() => (catalogos.data?.contas ?? []).filter((c) => c.ativo), [catalogos.data]);
  const lista = useInfiniteQuery({
    queryKey: ["caixa", "lista", listaAba, filtrosAba(listaAba)], initialPageParam: null as CaixaPagina["cursor"],
    queryFn: ({ pageParam }) => caixaLista(listaAba, filtrosAba(listaAba), pageParam), getNextPageParam: (p) => p.cursor,
    placeholderData: keepPreviousData, enabled: permitido && aba !== "resumo",
  });
  const linhas = useMemo(() => lista.data?.pages.flatMap((p) => p.linhas) ?? [], [lista.data]);
  const grupos = lista.data?.pages[0]?.grupos ?? [];
  const totaisVisiveis = totais && (lista.data?.pages[0]?.totais_visiveis ?? false);
  const contador = (a: CaixaAba) => { const d = qc.getQueryData<Lista>(["caixa", "lista", a, filtrosAba(a)]); return d?.pages[0]?.grupos.reduce((s, g) => s + g.contagem, 0); };

  const [ocultar, setOcultar] = useState(() => localStorage.getItem("caixa:ocultar") === "1");
  const saldos = useQuery({ queryKey: ["caixa", "saldos", hoje], queryFn: () => cashBalances(hoje), enabled: permitido && totais });
  const resumo = useQuery({ queryKey: ["caixa", "resumo", mes, filtros], queryFn: () => cashSummary({ month: mes, basis: "competencia", account: filtros.conta_id, category: filtros.categoria_id, area: filtros.area_id, project: filtros.projeto_id }), enabled: permitido && totais && aba === "resumo" });

  const [sel, setSel] = useState<Set<string>>(new Set()); const [ordem, setOrdem] = useState<Ordem | null>(null);
  useEffect(() => { setSel(new Set()); }, [aba, filtros, mes]);
  const [form, setForm] = useState<{ mode: "create" | "edit" | "duplicate" | "transfer"; row?: CashRow } | null>(null);
  const [importar, setImportar] = useState(false); const [pagar, setPagar] = useState<CaixaLinha[]>([]); const [cancelar, setCancelar] = useState<CaixaLinha[]>([]); const [motivo, setMotivo] = useState("");
  const anexoRef = useRef<HTMLInputElement>(null); const [anexoAlvo, setAnexoAlvo] = useState<CaixaLinha | null>(null);

  const invalidar = useCallback(() => { void qc.invalidateQueries({ queryKey: ["caixa", "lista"] }); void qc.invalidateQueries({ queryKey: ["caixa", "detalhe"] }); if (totais) void qc.invalidateQueries({ queryKey: ["caixa", "saldos"] }); }, [qc, totais]);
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

  const empresas = useMemoEmpresas(saldos.data, catalogos.data?.contas);
  if (roles.isLoading) return <AppLayout><div className="space-y-4 py-6"><Skeleton className="h-10 w-48" /><Skeleton className="h-64 w-full" /></div></AppLayout>;
  if (!permitido) return <AppLayout><div className="py-6"><h1 className="font-display text-4xl">Caixa</h1><p role="alert" className="mt-2 text-ink-secondary">Este acesso não inclui o financeiro. Fale com a administração se precisar.</p></div></AppLayout>;

  const [y, m] = mes.split("-").map(Number);
  const chips: Array<[string, string]> = [];
  const nomeDe = (k: string, id?: string) => !id ? "" : k === "conta" ? catalogos.data?.contas.find((c) => c.id === id)?.nome : k === "categoria" ? catalogos.data?.categorias.find((c) => c.id === id)?.nome : k === "area" ? catalogos.data?.areas.find((c) => c.id === id)?.nome : catalogos.data?.projetos.find((c) => c.id === id)?.titulo;
  for (const [k, id] of [["conta", filtros.conta_id], ["categoria", filtros.categoria_id], ["area", filtros.area_id], ["projeto", filtros.projeto_id]] as const) if (id) chips.push([k, nomeDe(k, id) ?? "Filtro"]);
  if (filtros.revisar) chips.push(["revisar", "A revisar"]);
  const sel1 = linhas.filter((l) => sel.has(l.id));

  return (
    <AppLayout>
      <TooltipProvider delayDuration={200}>
      <main className="space-y-8 py-6 pb-28">
        <header className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-4xl font-semibold">Caixa</h1>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-md border border-border bg-card">
                <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Mês anterior" onClick={() => setParam("mes", addMes(mes, -1))}><ChevronLeft className="h-4 w-4" /></Button>
                <span className="min-w-32 text-center text-sm capitalize">{MESES[m - 1]} <N>{y}</N></span>
                <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Próximo mês" onClick={() => setParam("mes", addMes(mes, 1))}><ChevronRight className="h-4 w-4" /></Button>
              </div>
              <Button variant="outline" onClick={() => setForm({ mode: "transfer" })}><ArrowRightLeft className="mr-2 h-4 w-4" />Transferir</Button>
              <Button variant="outline" disabled title="Chega na próxima etapa do Caixa"><Layers className="mr-2 h-4 w-4" />Lançar vários</Button>
              <Button onClick={() => setForm({ mode: "create" })}><Plus className="mr-2 h-4 w-4" />Lançar</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Mais opções do Caixa"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={async () => { try { await exportCash({ month: mes, basis: "pagamento", account: filtros.conta_id, category: filtros.categoria_id, area: filtros.area_id, project: filtros.projeto_id }); toast.success("Planilha exportada."); } catch { toast.error("Não foi possível exportar."); } }}><Download className="mr-2 h-4 w-4" />Exportar planilha</DropdownMenuItem>
                  {admin && <DropdownMenuItem onSelect={() => setImportar(true)}><Upload className="mr-2 h-4 w-4" />Importar</DropdownMenuItem>}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          {aba !== "resumo" && <div className="max-w-3xl space-y-1">{lista.isLoading && !lista.data ? <Skeleton className="h-9 w-2/3" /> : <Frase aba={listaAba} grupos={grupos} />}</div>}
          {totais && empresas.length > 0 && (
            <div className="flex flex-wrap items-stretch gap-3">
              {empresas.map((e) => <div key={e.empresa} className="min-w-52 flex-1 rounded-lg bg-card px-5 py-4 shadow-e1">
                <p className="type-label">{e.empresa}</p>
                <p className="mt-1 font-sans text-2xl font-semibold tabular-nums">{ocultar ? "R$ ••••" : brl(e.total)}</p>
                <p className="mt-1 text-xs text-ink-secondary">{e.contas.map((c) => `${c.nome}${ocultar ? "" : ` ${brl(c.saldo)}`}`).join(" · ")}</p>
              </div>)}
              <Button variant="ghost" className="self-center" onClick={() => { const v = !ocultar; setOcultar(v); localStorage.setItem("caixa:ocultar", v ? "1" : "0"); }}>{ocultar ? <Eye className="mr-2 h-4 w-4" /> : <EyeOff className="mr-2 h-4 w-4" />}{ocultar ? "Mostrar valores" : "Ocultar valores"}</Button>
            </div>
          )}
        </header>

        <Tabs value={aba} onValueChange={(v) => setParam("aba", v === "pagar" ? null : v)}>
          <TabsList className="h-auto justify-start gap-1 bg-transparent p-0">
            {([["pagar", "A pagar"], ["receber", "A receber"], ["extrato", "Extrato"]] as const).map(([v, t]) => { const n = contador(v); return <TabsTrigger key={v} value={v} className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-e1">{t}{n !== undefined && v !== "extrato" && <span className="rounded-full bg-muted px-1.5 font-sans text-xs tabular-nums">{n}</span>}</TabsTrigger>; })}
            {totais && <TabsTrigger value="resumo" className="data-[state=active]:bg-card data-[state=active]:shadow-e1">Resumo</TabsTrigger>}
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-field" /><Input aria-label="Buscar no Caixa" className="pl-9" placeholder="Buscar descrição, favorecido, projeto" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
          <Popover>
            <PopoverTrigger asChild><Button variant="outline"><SlidersHorizontal className="mr-2 h-4 w-4" />Filtros{chips.length ? <span className="ml-2 font-sans tabular-nums">{chips.length}</span> : null}</Button></PopoverTrigger>
            <PopoverContent align="start" className="w-80 space-y-3">
              {([["conta", "Conta"], ["categoria", "Categoria"], ["area", "Área"], ["projeto", "Projeto"]] as const).map(([k, t]) => (
                <div key={k} className="space-y-1.5"><Label>{t}</Label>
                  <Select value={sp.get(k) || "todas"} onValueChange={(v) => setParam(k, v === "todas" ? null : v)}>
                    <SelectTrigger aria-label={`Filtrar ${t.toLowerCase()}`}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todas">Todas</SelectItem>
                      {k === "conta" && <><SelectGroup>{contasAtivas.map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectGroup>
                        {aba === "extrato" && <SelectGroup><SelectLabel>Inativas</SelectLabel>{catalogos.data?.contas.filter((c) => !c.ativo).map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectGroup>}</>}
                      {k === "categoria" && catalogos.data?.categorias.filter((c) => aba === "extrato" || aba === "resumo" || c.tipo === (aba === "receber" ? "entrada" : "saida")).map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
                      {k === "area" && catalogos.data?.areas.map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
                      {k === "projeto" && catalogos.data?.projetos.map((c) => <SelectItem key={c.id} value={c.id}>{c.titulo}{c.cliente ? ` · ${c.cliente}` : ""}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              ))}
              <label className="flex min-h-11 items-center gap-2 text-sm"><Checkbox checked={filtros.revisar ?? false} onCheckedChange={(v) => setParam("revisar", v === true ? "1" : null)} />Só a revisar</label>
            </PopoverContent>
          </Popover>
          {chips.map(([k, t]) => <Chip key={k} variant="outline" onClick={() => setParam(k, null)} aria-label={`Remover filtro ${t}`}>{t}<X className="h-3 w-3" /></Chip>)}
        </div>

        {aba === "resumo" ? (
          resumo.isLoading ? <Skeleton className="h-40 w-full" /> : resumo.error ? <div role="alert" className="space-y-2"><p>Não foi possível calcular o resumo.</p><Button variant="outline" onClick={() => resumo.refetch()}>Tentar novamente</Button></div> : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">{([["Entradas", resumo.data?.entradas], ["Saídas", resumo.data?.saidas], ["Resultado", resumo.data?.resultado]] as const).map(([t, v]) => <div key={t} className="rounded-lg bg-card px-5 py-4 shadow-e1"><p className="type-label">{t}</p><p className="mt-1 font-sans text-2xl font-semibold tabular-nums">{brl(Number(v ?? 0))}</p></div>)}</div>
              {(["categoria", "area", "projeto"] as const).map((dim) => { const rows = resumo.data?.grupos.filter((g) => g.dimensao === dim) ?? []; return rows.length ? <section key={dim} className="card-filete card-filete-muted rounded-lg bg-card p-5 pl-6 shadow-e2"><h2 className="mb-3 font-display text-2xl">Por {dim === "area" ? "área" : dim}</h2>{rows.map((g) => <div key={`${g.nome}${g.tipo}`} className="flex justify-between border-b border-border/60 py-2 text-sm last:border-0"><span>{g.nome} <span className="text-ink-secondary">· {g.tipo === "entrada" ? "Entrada" : "Saída"}</span></span><span className="font-sans tabular-nums">{g.tipo === "saida" ? "−" : ""}{brl(g.valor)}</span></div>)}</section> : null; })}
            </div>
          )
        ) : lista.isLoading && !lista.data ? (
          <div className="space-y-3"><Skeleton className="h-48 w-full" /><Skeleton className="h-32 w-full" /></div>
        ) : lista.error && !lista.data ? (
          <div role="alert" className="rounded-lg bg-card p-6 shadow-e2"><Vazio titulo="Não conseguimos carregar o Caixa." texto="Verifique a conexão e tente de novo." /><div className="flex justify-center"><Button variant="outline" onClick={() => lista.refetch()}>Tentar novamente</Button></div></div>
        ) : (
          <div className={lista.isPlaceholderData ? "opacity-70 transition-opacity" : "transition-opacity"}>
            <CaixaGrupos aba={listaAba} linhas={linhas} resumo={grupos} totais={totaisVisiveis} contas={contasAtivas} acoes={acoes} hoje={hoje} selecionadas={sel} ordem={ordem} onOrdem={setOrdem} onSelecionar={(id, v) => setSel((s) => { const n = new Set(s); if (v) n.add(id); else n.delete(id); return n; })} />
            {lista.hasNextPage && <div className="flex justify-center pt-6"><Button variant="outline" disabled={lista.isFetchingNextPage} onClick={() => lista.fetchNextPage()}>{lista.isFetchingNextPage ? "Carregando..." : "Carregar mais 50"}</Button></div>}
          </div>
        )}

        {sel1.length > 0 && (
          <div className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-e3" role="region" aria-label="Ações em lote">
            <span className="text-sm"><N>{sel1.length}</N> {plural(sel1.length, "selecionado", "selecionados")}</span>
            {listaAba !== "extrato" && <Button onClick={() => setPagar(sel1.filter((l) => l.status === "previsto"))}>Dar baixa</Button>}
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

function useMemoEmpresas(saldos: Array<{ id: string; nome: string; saldo_realizado: number }> | undefined, contas: Array<{ id: string; empresa: string | null; ativo: boolean }> | undefined) {
  return useMemo(() => {
    const m = new Map<string, { empresa: string; total: number; contas: Array<{ nome: string; saldo: number }> }>();
    for (const s of saldos ?? []) {
      const c = contas?.find((x) => x.id === s.id); if (c && !c.ativo) continue;
      const e = c?.empresa || "Outras"; const g = m.get(e) ?? { empresa: e, total: 0, contas: [] };
      g.total += Number(s.saldo_realizado); g.contas.push({ nome: s.nome, saldo: Number(s.saldo_realizado) }); m.set(e, g);
    }
    return [...m.values()];
  }, [saldos, contas]);
}
