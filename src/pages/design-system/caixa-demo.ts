// Fictitious data for the /design-system showcase only. Never import from app screens.
import type { ItemBusca, ResultadoBusca } from "@/components/blocks/busca-com-criar";

export const DEMO_FAVORECIDOS: ItemBusca[] = [
  { id: "f1", rotulo: "Viveiro Flor do Campo", detalhe: "Pix CNPJ final 0142" },
  { id: "f2", rotulo: "Terra Viva Insumos", detalhe: "Conta Safra final 8810" },
  { id: "f3", rotulo: "Pedreira São Bento", detalhe: "Sem dado de pagamento" },
];
export const DEMO_PROJETOS: ItemBusca[] = [
  { id: "p1", rotulo: "Implantação Jardim Acácias", detalhe: "Cliente: Helena Prado" },
  { id: "p2", rotulo: "Manutenção Residencial Ipês", detalhe: "Cliente: Condomínio Ipês" },
];
export const DEMO_CLIENTES: ItemBusca[] = [
  { id: "c1", rotulo: "Helena Prado", detalhe: "CPF final 21" }, { id: "c2", rotulo: "Condomínio Ipês", detalhe: "CNPJ final 01" },
];
export const DEMO_CATEGORIAS: ItemBusca[] = [
  { id: "k1", rotulo: "Plantas", grupo: "Custos de obra" }, { id: "k2", rotulo: "Insumos", grupo: "Custos de obra" },
  { id: "k3", rotulo: "Fretes", grupo: "Custos de obra" }, { id: "k4", rotulo: "Salários", grupo: "Pessoal" },
  { id: "k5", rotulo: "Combustível", grupo: "Operação" }, { id: "k6", rotulo: "Mudas especiais", grupo: "Custos de obra", pendente: true },
];

const normal = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Simulates a server search with a small delay; "parecidos" share the first three letters. */
export function buscaDemo(lista: ItemBusca[]) {
  return async (termo: string): Promise<ResultadoBusca> => {
    await new Promise((r) => setTimeout(r, 200));
    const t = normal(termo);
    const itens = lista.filter((i) => normal(i.rotulo).includes(t));
    const parecidos = itens.length ? [] : lista.filter((i) => normal(i.rotulo).split(" ").some((p) => p.slice(0, 3) === t.slice(0, 3)));
    return { itens, parecidos };
  };
}
