import { useState } from "react";
import { Copy, Pencil, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SurfaceCard } from "@/components/primitives/SurfaceCard";
import { MarcaSugerido } from "@/components/primitives/marca-sugerido";
import { BuscaComCriar, type ItemBusca } from "@/components/blocks/busca-com-criar";
import { CampoAssistente } from "@/components/blocks/campo-assistente";
import { PainelEmpilhadoProvider, usePainelEmpilhado, type CamadaCtx } from "@/components/blocks/painel-empilhado";
import { PrazoCelula } from "@/components/caixa/prazo-celula";
import { CopiarPagamento } from "@/components/caixa/copiar-pagamento";
import { LinhaAberta } from "@/components/caixa/linha-aberta";
import { FraseResumo } from "@/components/caixa/frase-resumo";
import { hojeSP } from "@/lib/caixa-format";
import { montarCobranca } from "@/lib/caixa-pecas";
import { aplicarPreenchimento, desfazerPreenchimento, type PreenchimentoAssistente } from "@/lib/assistente-preenchimento";
import { DEMO_CATEGORIAS, DEMO_CLIENTES, DEMO_FAVORECIDOS, DEMO_PROJETOS, buscaDemo } from "./caixa-demo";
import { toast } from "sonner";

const somarDias = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const novoItem = (nome: string, detalhe?: string): ItemBusca => ({ id: `novo-${nome}`, rotulo: nome, detalhe });

function FormSimples({ ctx, campos, nomeInicial, extra, mensagem }: { ctx: CamadaCtx; campos: string[]; nomeInicial: string; extra?: React.ReactNode; mensagem: string }) {
  const [nome, setNome] = useState(nomeInicial);
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); ctx.escolher(novoItem(nome, "Recém-cadastrado"), mensagem); }}>
      <div className="space-y-1.5"><Label htmlFor="f-nome">Nome</Label><Input id="f-nome" className="h-11" value={nome} onChange={(e) => setNome(e.target.value)} /></div>
      {campos.map((c) => <div key={c} className="space-y-1.5"><Label htmlFor={`f-${c}`}>{c}</Label><Input id={`f-${c}`} className="h-11" /></div>)}
      {extra}
      <p className="text-xs text-ink-secondary">Na vitrine nada é gravado; o item volta escolhido para conferência.</p>
      <Button type="submit" className="h-11 w-full">Cadastrar</Button>
    </form>
  );
}

function NovoProjeto({ ctx, nome }: { ctx: CamadaCtx; nome: string }) {
  const [cliente, setCliente] = useState<ItemBusca | null>(null);
  return <FormSimples ctx={ctx} nomeInicial={nome} campos={["Tipo"]} mensagem="Projeto cadastrado e escolhido" extra={
    <div className="space-y-1.5"><Label>Cliente</Label>
      <BuscaComCriar chave="demo-cliente" rotulo="Cliente" valor={cliente} onEscolher={setCliente} buscar={buscaDemo(DEMO_CLIENTES)}
        onCadastrar={(t) => ctx.empilhar({ id: "novo-cliente", titulo: "Novo cliente", onEscolher: (v) => setCliente(v as ItemBusca), conteudo: (c) => <FormSimples ctx={c} nomeInicial={t} campos={["CPF ou CNPJ", "Telefone"]} mensagem="Cliente cadastrado e escolhido" /> })} />
    </div>} />;
}

const SUGESTAO: PreenchimentoAssistente = { mensagem: "Preenchi favorecido, valor, vencimento e projeto pelo que você contou. Confira antes de lançar.", campos: [
  { campo: "favorecido", valor: DEMO_FAVORECIDOS[0], origem: "texto", confianca: "alta" }, { campo: "valor", valor: "6177.50", origem: "texto", confianca: "alta" },
  { campo: "projeto", valor: DEMO_PROJETOS[0], origem: "texto", confianca: "media" }] };

interface Valores extends Record<string, unknown> { favorecido: ItemBusca | null; projeto: ItemBusca | null; categoria: ItemBusca | null; valor: string }

function Lancar({ ctx }: { ctx: CamadaCtx }) {
  const [v, setV] = useState<Valores>({ favorecido: null, projeto: null, categoria: null, valor: "" });
  const [antes, setAntes] = useState<Record<string, unknown> | null>(null);
  const [sugeridos, setSugeridos] = useState<Set<string>>(new Set());
  const [aMao, setAMao] = useState<Set<string>>(new Set());
  const [lendo, setLendo] = useState(false);
  const mudar = (campo: "favorecido" | "projeto" | "categoria" | "valor", valor: unknown) => { setV((x) => ({ ...x, [campo]: valor })); setAMao((s) => new Set(s).add(campo)); setSugeridos((s) => { const n = new Set(s); n.delete(campo); return n; }); };
  const marca = (c: string) => sugeridos.has(c) ? <MarcaSugerido motivo="Pelo que você contou" /> : null;
  return (
    <div className="space-y-5">
      <CampoAssistente tela="caixa.lancar" lendo={lendo} mensagem={antes ? SUGESTAO.mensagem : null}
        onEnviar={() => { setLendo(true); setTimeout(() => { const r = aplicarPreenchimento(v, SUGESTAO); setV(r.valores); setAntes(r.anteriores); setSugeridos(r.sugeridos); setAMao(new Set()); setLendo(false); }, 600); }}
        onDesfazer={() => { if (antes) { setV(desfazerPreenchimento(v, antes, aMao)); setAntes(null); setSugeridos(new Set()); toast.success("Preenchimento desfeito"); } }} />
      <div className="space-y-1.5"><div className="flex items-center gap-2"><Label>Favorecido</Label>{marca("favorecido")}</div>
        <BuscaComCriar chave="demo-fav" rotulo="Favorecido" valor={v.favorecido} onEscolher={(i) => mudar("favorecido", i)} buscar={buscaDemo(DEMO_FAVORECIDOS)}
          onCadastrar={(t) => ctx.empilhar({ id: "novo-fornecedor", titulo: "Novo fornecedor", onEscolher: (x) => mudar("favorecido", x), conteudo: (c) => <FormSimples ctx={c} nomeInicial={t} campos={["CNPJ ou CPF"]} mensagem="Fornecedor cadastrado e escolhido" /> })} />
      </div>
      <div className="space-y-1.5"><div className="flex items-center gap-2"><Label htmlFor="d-valor">Valor</Label>{marca("valor")}</div>
        <Input id="d-valor" inputMode="decimal" className="h-11 font-sans text-lg tabular-nums" value={v.valor} onChange={(e) => mudar("valor", e.target.value)} /></div>
      <div className="space-y-1.5"><div className="flex items-center gap-2"><Label>Projeto</Label>{marca("projeto")}</div>
        <BuscaComCriar chave="demo-proj" rotulo="Projeto" valor={v.projeto} onEscolher={(i) => mudar("projeto", i)} buscar={buscaDemo(DEMO_PROJETOS)}
          onCadastrar={(t) => ctx.empilhar({ id: "novo-projeto", titulo: "Novo projeto", onEscolher: (x) => mudar("projeto", x), conteudo: (c) => <NovoProjeto ctx={c} nome={t} /> })} />
      </div>
      <div className="space-y-1.5"><Label>Categoria</Label>
        <BuscaComCriar chave="demo-cat" rotulo="Categoria" valor={v.categoria} onEscolher={(i) => mudar("categoria", i)} buscar={buscaDemo(DEMO_CATEGORIAS)} grupos={DEMO_CATEGORIAS}
          onCadastrar={(t) => ctx.empilhar({ id: "nova-categoria", titulo: "Nova categoria", onEscolher: (x) => mudar("categoria", { ...(x as ItemBusca), pendente: true }), conteudo: (c) => <FormSimples ctx={c} nomeInicial={t} campos={["Dentro de"]} mensagem="Categoria criada, aguardando aprovação" /> })} />
      </div>
      <FraseResumo dados={{ tipo: "saida", valor: Number(v.valor.replace(",", ".")) || null, favorecido: v.favorecido?.rotulo, centro: v.projeto?.rotulo, vencimento: somarDias(hojeSP(), 3), conta: "PJ MFM · Safra", forma: "Pix" }} />
    </div>
  );
}

function Demo() {
  const painel = usePainelEmpilhado();
  const hoje = hojeSP();
  const copia = (texto: string) => async () => texto;
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="type-label">Painel empilhado e busca com criar</p>
        <p className="text-sm text-ink-secondary">Digite um nome que não existe (por exemplo "Jardim Novo") em Projeto para empilhar Novo projeto e, dentro dele, Novo cliente. Esc volta uma camada.</p>
        <Button className="h-11" onClick={() => painel.abrir({ id: "lancar", titulo: "Lançar", conteudo: (c) => <Lancar ctx={c} /> })}>Abrir Lançar</Button>
      </div>
      <div className="space-y-3">
        <p className="type-label">Prazo</p>
        <div className="flex flex-wrap gap-8">
          <PrazoCelula data={somarDias(hoje, -3)} hoje={hoje} /><PrazoCelula data={hoje} hoje={hoje} /><PrazoCelula data={somarDias(hoje, 5)} hoje={hoje} />
        </div>
      </div>
      <div className="space-y-3">
        <p className="type-label">Copiar</p>
        <div className="flex flex-wrap items-center gap-3">
          <CopiarPagamento estado="pix" nome="Viveiro Flor do Campo" obterTexto={copia("chave-ficticia@exemplo.com")} />
          <CopiarPagamento estado="conta" nome="Terra Viva Insumos" obterTexto={copia("Safra 0000 conta 00000-0")} />
          <CopiarPagamento estado="boleto" nome="Pedreira São Bento" obterTexto={copia("00000.00000 00000.000000 00000.000000 0 00000000000000")} />
          <CopiarPagamento estado="aguardando" nome="Terra Viva" obterTexto={copia("")} />
          <CopiarPagamento estado="aguardando" podeConfirmar nome="Terra Viva" obterTexto={copia("")} onConfirmar={() => toast.success("Conta confirmada")} />
          <CopiarPagamento estado="sem_dado" nome="Pedreira" obterTexto={copia("")} onCadastrar={() => toast.info("Abriria o cadastro de dados de pagamento")} />
          <CopiarPagamento estado="ler_boleto" nome="Pedreira" obterTexto={copia("")} onLerBoleto={() => toast.info("Abriria o anexo do PDF do boleto")} />
          <CopiarPagamento estado="pix" cobranca nome="Helena Prado" obterTexto={copia(montarCobranca({ cliente: "Helena Prado", descricao: "Implantação Jardim Acácias · parcela 2/3", valor: 4800, vencimento: somarDias(hoje, 2), conta: { nome: "PJ MFM · Safra", chave_pix: "chave-ficticia@exemplo.com" } }))} />
        </div>
      </div>
      <div className="space-y-3">
        <p className="type-label">Linha aberta</p>
        <div className="overflow-hidden rounded-lg border border-border">
          <LinhaAberta
            campos={[{ rotulo: "Descrição", valor: "Mudas de pitangueira" }, { rotulo: "Valor", valor: <span className="tabular-nums">R$ 6.177,50</span> }, { rotulo: "Categoria", valor: "Plantas" }, { rotulo: "Projeto", valor: "Implantação Jardim Acácias · Helena Prado" }]}
            pagamento="Pix CNPJ final 0142 · confirmado"
            documentos={[{ rotulo: "Abrir boleto", onAbrir: () => toast.info("Abriria o arquivo com link temporário") }]}
            origem={{ rotulo: "Solicitação de compra", href: "/design-system" }}
            historico={Array.from({ length: 7 }, (_, i) => ({ quem: i % 2 ? "Marina Alves" : "Rafael Costa", frase: i === 6 ? "lançou" : "alterou vencimento", quando: new Date(Date.now() - i * 86400000).toISOString() }))}
            acoes={<><Button size="sm" variant="outline"><Pencil className="mr-2 h-4 w-4" />Editar</Button><Button size="sm" variant="outline"><Copy className="mr-2 h-4 w-4" />Duplicar</Button>
              <Button size="sm" variant="outline"><Upload className="mr-2 h-4 w-4" />Anexar comprovante</Button><Button size="sm" variant="ghost"><X className="mr-2 h-4 w-4" />Cancelar</Button></>} />
        </div>
      </div>
    </div>
  );
}

export function CaixaPecasVitrine() {
  return <PainelEmpilhadoProvider><SurfaceCard><Demo /></SurfaceCard></PainelEmpilhadoProvider>;
}
