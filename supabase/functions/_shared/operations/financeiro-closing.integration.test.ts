import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const sessionPaths = {
  admin: Bun.env.FIN1_ADMIN_SESSION_FILE,
  administrativo: Bun.env.FIN1_ADMINISTRATIVO_SESSION_FILE,
  campo: Bun.env.FIN1_CAMPO_SESSION_FILE,
};
const enabled = Boolean(sessionPaths.admin && sessionPaths.administrativo && sessionPaths.campo);
type Client = ReturnType<typeof createClient>;

async function sessionClient(path: string): Promise<Client> {
  const url = Bun.env.VITE_SUPABASE_URL;
  const key = Bun.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Provide the app's public configuration.");
  const parsed = z.object({ session: z.object({ access_token: z.string() }) }).parse(JSON.parse(await readFile(path, "utf8")));
  return createClient(url, key, { global: { headers: { Authorization: `Bearer ${parsed.session.access_token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
}

function assertNoError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

describe.skipIf(!enabled)("FIN-1 closing integration", () => {
  test("approved closing decisions and real role boundaries", async () => {
    const admin = await sessionClient(sessionPaths.admin!);
    const staff = await sessionClient(sessionPaths.administrativo!);
    const field = await sessionClient(sessionPaths.campo!);
    const tag = `[TESTE FIN1 FECHAMENTO] ${crypto.randomUUID()}`;
    let clientId: string | null = null;
    let projectId: string | null = null;
    let parcelaId: string | null = null;
    let insumoId: string | null = null;
    let stockId: string | null = null;
    const receiptPaths: string[] = [];

    try {
      const { data: adminUser } = await admin.auth.getUser();
      const { data: staffUser } = await staff.auth.getUser();
      const { data: fieldUser } = await field.auth.getUser();
      expect(adminUser.user).not.toBeNull();
      expect(staffUser.user).not.toBeNull();
      expect(fieldUser.user).not.toBeNull();

      const { data: account, error: accountError } = await admin.from("financeiro_contas").select("id,nome").eq("nome", "PJ Itaú").single();
      assertNoError(accountError);
      const { data: balancesBefore, error: balancesBeforeError } = await admin.rpc("financeiro_saldos", { p_data: "2026-01-03" });
      assertNoError(balancesBeforeError);
      const before = (balancesBefore as Array<{ id: string; saldo_realizado: number }>).find((row) => row.id === account.id)?.saldo_realizado ?? 0;

      const { data: client, error: clientError } = await admin.from("clientes").insert({ nome: tag }).select("id").single();
      assertNoError(clientError);
      clientId = client.id;
      const { data: project, error: projectError } = await admin.from("projetos").insert({ cliente_id: clientId, titulo: tag, tipo: "implantacao", status: "em_execucao" }).select("id,status").single();
      assertNoError(projectError);
      projectId = project.id;
      const { data: installment, error: installmentError } = await admin.from("financeiro_parcelas").insert({ projeto_id: projectId, cliente_id: clientId, numero_parcela: 1, valor: 100, data_vencimento: "2026-12-10", status: "pendente", tipo: "avulsa" }).select("id").single();
      assertNoError(installmentError);
      parcelaId = installment.id;

      const { data: planned, error: plannedError } = await admin.from("financeiro_movimentacoes").select("id,descricao,valor,status,data_vencimento").eq("parcela_id", parcelaId).single();
      assertNoError(plannedError);
      expect(planned.status).toBe("previsto");
      expect(Number(planned.valor)).toBe(100);

      const staffReceipt = `${staffUser.user!.id}/${crypto.randomUUID()}.png`;
      const { error: staffUploadError } = await staff.storage.from("financeiro-comprovantes").upload(staffReceipt, new Uint8Array([137, 80, 78, 71]), { contentType: "image/png" });
      assertNoError(staffUploadError);
      receiptPaths.push(staffReceipt);

      const { error: partialError } = await staff.rpc("financeiro_operar", {
        p_acao: "baixar",
        p_dados: { data_pagamento: "2026-12-01", conta_id: account.id, valor: 40, novo_vencimento_restante: "2026-12-20", comprovante_path: staffReceipt },
        p_ids: [planned.id], p_motivo: null, p_confirmado: true,
      });
      assertNoError(partialError);

      const { data: splitRows, error: splitError } = await admin.from("financeiro_movimentacoes").select("id,descricao,valor,status,data_vencimento,projeto_id,cliente_id,parcela_id,comprovante_path").eq("parcela_id", parcelaId).order("created_at").order("id");
      assertNoError(splitError);
      expect(splitRows).toHaveLength(2);
      const realized = splitRows.find((row) => row.status === "realizado");
      const remainder = splitRows.find((row) => row.status === "previsto");
      expect(Number(realized?.valor)).toBe(40);
      expect(realized?.comprovante_path).toBe(staffReceipt);
      expect(Number(remainder?.valor)).toBe(60);
      expect(remainder?.data_vencimento).toBe("2026-12-20");
      expect(remainder?.descricao).toBe(planned.descricao);
      expect(remainder?.projeto_id).toBe(projectId);
      expect(remainder?.cliente_id).toBe(clientId);
      expect(remainder?.parcela_id).toBe(parcelaId);

      const { data: partialInstallment, error: partialInstallmentError } = await admin.from("financeiro_parcelas").select("status,valor_recebido").eq("id", parcelaId).single();
      assertNoError(partialInstallmentError);
      expect(partialInstallment.status).toBe("pendente");
      expect(Number(partialInstallment.valor_recebido)).toBe(40);
      const { data: partialProject, error: partialProjectError } = await admin.from("projetos").select("status").eq("id", projectId).single();
      assertNoError(partialProjectError);
      expect(partialProject.status).not.toBe("concluido");

      const { error: finalPaymentError } = await staff.rpc("financeiro_operar", { p_acao: "baixar", p_dados: { data_pagamento: "2026-12-02", conta_id: account.id, valor: 60 }, p_ids: [remainder!.id], p_motivo: null, p_confirmado: true });
      assertNoError(finalPaymentError);
      const { data: paidInstallment, error: paidInstallmentError } = await admin.from("financeiro_parcelas").select("status,valor_recebido").eq("id", parcelaId).single();
      assertNoError(paidInstallmentError);
      expect(paidInstallment.status).toBe("pago");
      expect(Number(paidInstallment.valor_recebido)).toBe(100);
      const { data: completedProject, error: completedProjectError } = await admin.from("projetos").select("status").eq("id", projectId).single();
      assertNoError(completedProjectError);
      expect(completedProject.status).toBe("concluido");

      const { data: secondAccount, error: secondAccountError } = await admin.from("financeiro_contas").select("id,nome").eq("nome", "PJ Safra").single();
      assertNoError(secondAccountError);
      const { error: transferError } = await admin.rpc("financeiro_operar", { p_acao: "transferencia", p_dados: { descricao: `${tag} transferência`, valor: 25, status: "realizado", data_movimentacao: "2026-12-04", data_pagamento: "2026-12-04", conta_id: account.id, conta_destino_id: secondAccount.id }, p_ids: [], p_motivo: null, p_confirmado: true });
      assertNoError(transferError);
      const { data: transferRows, error: transferReadError } = await admin.from("financeiro_movimentacoes").select("id,tipo,valor,status,transferencia_id,categoria_dados:financeiro_categorias(nome)").eq("descricao", `${tag} transferência`);
      assertNoError(transferReadError);
      expect(transferRows).toHaveLength(2);
      expect(transferRows[0].transferencia_id).toBe(transferRows[1].transferencia_id);
      expect(transferRows.map((row) => row.tipo).sort()).toEqual(["entrada", "saida"]);
      const { error: pairCancelError } = await admin.rpc("financeiro_operar", { p_acao: "cancelar", p_dados: {}, p_ids: [transferRows[0].id], p_motivo: "Teste FIN-1", p_confirmado: true });
      assertNoError(pairCancelError);
      const { data: cancelledPair, error: cancelledPairError } = await admin.from("financeiro_movimentacoes").select("status").eq("descricao", `${tag} transferência`);
      assertNoError(cancelledPairError);
      expect(cancelledPair.map((row) => row.status)).toEqual(["cancelado", "cancelado"]);

      const { error: recurrenceError } = await admin.rpc("financeiro_operar", { p_acao: "recorrencia", p_dados: { tipo: "saida", categoria: "outros", descricao: `${tag} recorrência`, valor: 12, status: "previsto", data_movimentacao: "2026-01-31", data_vencimento: "2026-01-31", meses: 3 }, p_ids: [], p_motivo: null, p_confirmado: true });
      assertNoError(recurrenceError);
      const { data: recurrenceRows, error: recurrenceReadError } = await admin.from("financeiro_movimentacoes").select("data_vencimento,recorrencia_id").eq("descricao", `${tag} recorrência`).order("data_vencimento");
      assertNoError(recurrenceReadError);
      expect(recurrenceRows.map((row) => row.data_vencimento)).toEqual(["2026-01-31", "2026-02-28", "2026-03-31"]);
      expect(new Set(recurrenceRows.map((row) => row.recorrencia_id)).size).toBe(1);

      const { data: supply, error: supplyError } = await admin.from("insumos").insert({ nome: `${tag} insumo`, categoria: "Insumos", unidade: "un", preco_unitario: 25 }).select("id").single();
      assertNoError(supplyError);
      insumoId = supply.id;
      const { data: stock, error: stockError } = await admin.from("estoque_movimentacoes").insert({ item_id: insumoId, item_tipo: "insumo", tipo_movimento: "entrada", quantidade: 2, preco_unitario: 25, origem: "compra", registrado_por_nome: "Teste FIN-1" }).select("id,created_at").single();
      assertNoError(stockError);
      stockId = stock.id;
      const { data: stockCash, error: stockCashError } = await admin.from("financeiro_movimentacoes").select("valor,status,data_movimentacao,data_vencimento,data_pagamento,conta_id,revisar,categoria_dados:financeiro_categorias(nome)").eq("estoque_movimentacao_id", stockId).single();
      assertNoError(stockCashError);
      expect(Number(stockCash.valor)).toBe(50);
      expect(stockCash.status).toBe("previsto");
      expect(stockCash.data_vencimento).toBe(stockCash.data_movimentacao);
      expect(stockCash.data_pagamento).toBeNull();
      expect(stockCash.conta_id).toBeNull();
      expect(stockCash.revisar).toBe(true);
      expect((stockCash.categoria_dados as unknown as { nome: string }).nome).toBe("Insumos e materiais");

      const legacyCases = [
        { tipo: "saida", categoria: "servico", expected: "Outras despesas" },
        { tipo: "entrada", categoria: "recebimento_cliente", expected: "Outras receitas" },
        { tipo: "saida", categoria: "outros", expected: "Outras despesas" },
        { tipo: "entrada", categoria: "outros", expected: "Outras receitas" },
      ] as const;
      for (const item of legacyCases) {
        const { data: saved, error: saveError } = await admin.rpc("financeiro_operar", { p_acao: "salvar", p_dados: { tipo: item.tipo, categoria: item.categoria, descricao: `${tag} ${item.categoria} ${item.tipo}`, valor: 10, status: "previsto", data_movimentacao: "2026-12-01", data_vencimento: "2026-12-15" }, p_ids: [], p_motivo: null, p_confirmado: true });
        assertNoError(saveError);
        const id = (saved as Array<{ id: string }>)[0].id;
        const { data: legacy, error: legacyError } = await admin.from("financeiro_movimentacoes").select("revisar,categoria_dados:financeiro_categorias(nome)").eq("id", id).single();
        assertNoError(legacyError);
        expect((legacy.categoria_dados as unknown as { nome: string }).nome).toBe(item.expected);
        expect(legacy.revisar).toBe(true);
      }

      const { data: importCategory, error: importCategoryError } = await admin.from("financeiro_categorias").select("id").eq("tipo", "saida").eq("nome", "Outras despesas").single();
      assertNoError(importCategoryError);
      const importLines = Array.from({ length: 5 }, (_, index) => ({ tipo: "saida", categoria: "outros", categoria_id: importCategory.id, descricao: `${tag} importação ${index + 1}`, valor: index + 1, status: "previsto", data_movimentacao: "2026-12-01", data_vencimento: "2026-12-15", id_externo: `${tag} import ${index + 1}` }));
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const { data: imported, error: importError } = await admin.rpc("financeiro_importar", { p_linhas: importLines, p_confirmado: true });
        assertNoError(importError);
        expect(imported).toHaveLength(5);
      }
      const { count: importCount, error: importCountError } = await admin.from("financeiro_movimentacoes").select("id", { count: "exact", head: true }).ilike("descricao", `${tag} importação%`);
      assertNoError(importCountError);
      expect(importCount).toBe(5);

      const { data: defaultData, error: defaultError } = await admin.rpc("financeiro_operar", { p_acao: "salvar", p_dados: { tipo: "saida", categoria: "outros", descricao: `${tag} vencimento padrão`, valor: 30, status: "previsto", data_movimentacao: "2026-12-01", data_vencimento: "2026-12-18" }, p_ids: [], p_motivo: null, p_confirmado: true });
      assertNoError(defaultError);
      const defaultId = (defaultData as Array<{ id: string }>)[0].id;
      const { error: defaultPaymentError } = await admin.rpc("financeiro_operar", { p_acao: "baixar", p_dados: { data_pagamento: "2026-12-03", conta_id: account.id, valor: 10 }, p_ids: [defaultId], p_motivo: null, p_confirmado: true });
      assertNoError(defaultPaymentError);
      const { data: defaultRemainder, error: defaultRemainderError } = await admin.from("financeiro_movimentacoes").select("data_vencimento,valor,status").eq("descricao", `${tag} vencimento padrão`).eq("status", "previsto").single();
      assertNoError(defaultRemainderError);
      expect(defaultRemainder.data_vencimento).toBe("2026-12-18");
      expect(Number(defaultRemainder.valor)).toBe(20);

      for (const item of [
        { tipo: "saida", valor: 7, data_pagamento: "2025-12-31" },
        { tipo: "entrada", valor: 11, data_pagamento: "2026-01-02" },
      ] as const) {
        const { error } = await admin.rpc("financeiro_operar", { p_acao: "salvar", p_dados: { tipo: item.tipo, categoria: "outros", descricao: `${tag} saldo ${item.data_pagamento}`, valor: item.valor, status: "realizado", data_movimentacao: item.data_pagamento, data_pagamento: item.data_pagamento, conta_id: account.id }, p_ids: [], p_motivo: null, p_confirmado: true });
        assertNoError(error);
      }
      const { data: balancesAfter, error: balancesAfterError } = await admin.rpc("financeiro_saldos", { p_data: "2026-01-03" });
      assertNoError(balancesAfterError);
      const after = (balancesAfter as Array<{ id: string; saldo_realizado: number }>).find((row) => row.id === account.id)?.saldo_realizado ?? 0;
      expect(Number(after)).toBe(Number(before) + 11);

      const { data: staffRows, error: staffRowsError } = await staff.from("financeiro_movimentacoes").select("id").eq("parcela_id", parcelaId);
      assertNoError(staffRowsError);
      expect(staffRows).toHaveLength(2);
      const { error: staffImportError } = await staff.rpc("financeiro_importar", { p_linhas: [], p_confirmado: true });
      expect(staffImportError).not.toBeNull();
      const { error: staffBalanceError } = await staff.rpc("financeiro_saldos", { p_data: "2026-12-31" });
      expect(staffBalanceError).not.toBeNull();
      const { error: staffSummaryError } = await staff.rpc("financeiro_resumo", { p_mes: "2026-12-01", p_criterio: "competencia", p_status: "realizado", p_conta: null, p_categoria: null, p_area: null, p_projeto: null });
      expect(staffSummaryError).not.toBeNull();

      for (const table of ["financeiro_movimentacoes", "financeiro_parcelas", "financeiro_contas", "financeiro_categorias"] as const) {
        const { data, error } = await field.from(table).select("id").limit(1);
        expect(error).toBeNull();
        expect(data).toEqual([]);
      }
      const { error: fieldOperationError } = await field.rpc("financeiro_operar", { p_acao: "salvar", p_dados: {}, p_ids: [], p_motivo: null, p_confirmado: true });
      expect(fieldOperationError).not.toBeNull();
      const { error: fieldBalanceError } = await field.rpc("financeiro_saldos", { p_data: "2026-12-31" });
      expect(fieldBalanceError).not.toBeNull();
      const fieldReceipt = `${fieldUser.user!.id}/${crypto.randomUUID()}.png`;
      const { error: fieldUploadError } = await field.storage.from("financeiro-comprovantes").upload(fieldReceipt, new Uint8Array([137, 80, 78, 71]), { contentType: "image/png" });
      expect(fieldUploadError).not.toBeNull();

      const adminReceipt = `${adminUser.user!.id}/${crypto.randomUUID()}.png`;
      const { error: adminUploadError } = await admin.storage.from("financeiro-comprovantes").upload(adminReceipt, new Uint8Array([137, 80, 78, 71]), { contentType: "image/png" });
      assertNoError(adminUploadError);
      receiptPaths.push(adminReceipt);
      const { data: signed, error: signedError } = await admin.storage.from("financeiro-comprovantes").createSignedUrl(adminReceipt, 300);
      assertNoError(signedError);
      expect(signed.signedUrl).toContain("http");
    } finally {
      const movementFilters = [`descricao.ilike.%${tag}%`];
      if (parcelaId) movementFilters.push(`parcela_id.eq.${parcelaId}`);
      if (stockId) movementFilters.push(`estoque_movimentacao_id.eq.${stockId}`);
      const { data: disposableMovements } = await admin.from("financeiro_movimentacoes").select("id").or(movementFilters.join(","));
      const dependencies = {
        movimentacoes: disposableMovements?.length ?? 0,
        parcelas: parcelaId ? 1 : 0,
        projetos: projectId ? 1 : 0,
        clientes: clientId ? 1 : 0,
        estoque: stockId ? 1 : 0,
        insumos: insumoId ? 1 : 0,
        comprovantes: receiptPaths.length,
        auditoria: "preservada",
      };
      console.log("Dependências descartáveis antes da limpeza:", JSON.stringify(dependencies));
      if (receiptPaths.length) {
        const { error } = await admin.storage.from("financeiro-comprovantes").remove(receiptPaths);
        assertNoError(error);
      }
      if (disposableMovements?.length) {
        const { error } = await admin.from("financeiro_movimentacoes").delete().in("id", disposableMovements.map((row) => row.id));
        assertNoError(error);
      }
      if (stockId) {
        const { error } = await admin.from("estoque_movimentacoes").delete().eq("id", stockId);
        assertNoError(error);
      }
      if (insumoId) {
        const { error } = await admin.from("insumos").delete().eq("id", insumoId);
        assertNoError(error);
      }
      if (clientId) {
        const { error } = await admin.from("clientes").delete().eq("id", clientId);
        assertNoError(error);
        const { count, error: countError } = await admin.from("clientes").select("id", { count: "exact", head: true }).eq("id", clientId);
        assertNoError(countError);
        expect(count).toBe(0);
      }
      const { count: remainingMovements, error: remainingError } = await admin.from("financeiro_movimentacoes").select("id", { count: "exact", head: true }).or(movementFilters.join(","));
      assertNoError(remainingError);
      expect(remainingMovements).toBe(0);
      console.log("Limpeza descartável conferida; contas de teste são removidas pelo ambiente ao fim da rodada.");
    }
  }, 120_000);
});
