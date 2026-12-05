import { describe, expect, it } from "bun:test";
import { relativoVencimento } from "../../../../src/lib/caixa-format";
import { historicoUnico } from "../../../../src/services/caixa-v2";

describe("caixa format", () => {
  it("relative due date", () => {
    expect(relativoVencimento("2026-12-05", "2026-12-05")).toBe("hoje");
    expect(relativoVencimento("2026-12-08", "2026-12-05")).toBe("em 3 dias");
    expect(relativoVencimento("2026-12-01", "2026-12-05")).toBe("há 4 dias");
  });
  it("history shows each change once", () => {
    const base = { quem: "A", antes: null, depois: null, motivo: null };
    const out = historicoUnico([
      { ...base, quando: "2026-12-05T10:00:00.000Z", acao: "status" },
      { ...base, quando: "2026-12-05T10:00:00.400Z", acao: "update" },
      { ...base, quando: "2026-12-06T10:00:00Z", acao: "status" },
    ]);
    expect(out.map((h) => h.acao)).toEqual(["update", "status"]);
  });
});
