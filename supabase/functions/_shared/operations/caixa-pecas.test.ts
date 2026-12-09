import { describe, expect, test } from "bun:test";
import { estadoPrazo, montarCobranca, montarFraseResumo, rotuloCopiar } from "../../../../src/lib/caixa-pecas";
import { aplicarPreenchimento, desfazerPreenchimento } from "../../../../src/lib/assistente-preenchimento";

describe("prazo", () => {
  test("vencido, hoje e futuro", () => {
    expect(estadoPrazo("2026-12-08", "2026-12-09")).toBe("vencido");
    expect(estadoPrazo("2026-12-09", "2026-12-09")).toBe("hoje");
    expect(estadoPrazo("2026-12-12", "2026-12-09")).toBe("futuro");
  });
});

describe("copiar", () => {
  test("boleto copia a linha digitável com toast próprio", () => expect(rotuloCopiar("boleto", false).toast).toBe("Linha digitável copiada"));
  test("não confirmado não copia; direção confirma", () => {
    expect(rotuloCopiar("aguardando", false)).toMatchObject({ copia: false, rotulo: "Aguardando confirmação" });
    expect(rotuloCopiar("aguardando", true)).toMatchObject({ copia: false, acao: "confirmar", rotulo: "Confirmar conta" });
  });
  test("cobrança leva Pix e assinatura", () => {
    const t = montarCobranca({ cliente: "Ana", descricao: "Parcela 1", valor: 100, vencimento: "2026-12-10", conta: { nome: "PJ", chave_pix: "chave" } });
    expect(t).toContain("Pix: chave");
    expect(t.endsWith("Equipe MFM")).toBe(true);
  });
});

describe("frase de resumo", () => {
  test("marca números", () => {
    const f = montarFraseResumo({ tipo: "saida", valor: 10, favorecido: "Vivá", vencimento: "2026-12-10" });
    expect(f.filter((x) => x.numero).map((x) => x.texto.replace(/\s/g, " "))).toEqual(["R$ 10,00", "10/12"]);
  });
});

describe("desfazer o preenchimento", () => {
  test("preserva o que a pessoa corrigiu à mão", () => {
    const { valores, anteriores } = aplicarPreenchimento({ valor: "", descricao: "" }, { mensagem: "", campos: [
      { campo: "valor", valor: "50", origem: "texto", confianca: "alta" }, { campo: "descricao", valor: "Adubo", origem: "texto", confianca: "alta" }] });
    const editado = { ...valores, descricao: "Adubo orgânico" };
    expect(desfazerPreenchimento(editado, anteriores, new Set(["descricao"]))).toEqual({ valor: "", descricao: "Adubo orgânico" });
  });
});
