# Access architecture

- Keep transport-neutral operation handlers under supabase/functions/_shared/operations; MCP and Mafe adapters import the same contracts and caller-scoped rules to prevent validation drift.
- Resolve pinned npm specifiers through Vite aliases for shared edge modules; Deno uses the same versions directly so neither runtime imports browser-only state.
- Calendar responsavel_id references colaboradores.id, matching task ownership; financial receipt amounts use numeric(14,2) in reais to preserve the existing ledger unit.
- Keep finance operation and consolidated-read permission predicates separate and shared; operating access never implies access to balances or aggregate results.
- Grant financial account metadata by explicit columns, excluding opening balances; expose balance reads only through caller-authorized aggregate functions.
- Keep financial catalog queries and receipt uploads in services with explicit projections; receipt helpers issue short-lived signed links, never public URLs.
- Route all cash mutations through financeiro_operar and use one derived installment synchronization trigger; partial payments split realized cash from the outstanding planned remainder.
- Keep monthly report date basis explicit and selectable; only caller-authorized functions can return consolidated or running balances.

- Account creation, temporary password reset and deactivation use the authenticated admin-usuarios function, never MCP tools, so credentials only reach the requesting admin screen.
- Share first-access expiry and access decisions in supabase/functions/_shared/access-policy.ts; frontend and MCP import the same pure rules to avoid enforcement drift.
- Count failed username logins atomically through the server-only record_login_failure function, so concurrent requests cannot overwrite counters.
- All MCP handlers must run requireAuth before accessing data; that guard checks both profile activity and mandatory password change with caller-scoped queries.
- Preserve generated MCP functions and auth client files; regenerate the manifest after MCP source changes and publish separately.
- Render the global assistant through AuthenticatedAssistant without navigation side effects, so signed-out visitors and first-access users cannot open product actions.
- Password equivalence probes must sign out locally, never globally, to avoid revoking the caller session when a temporary password is rejected.
- Admin-issued temporary password resets must confirm the existing auth email as account creation does, so legacy invitations can use username login without email acceptance.
- Normalize username and password login inputs with shared pure helpers on client and server to tolerate pasted whitespace without changing internal password characters.
- Catalog prices and supplier contacts have no column grant; read them only through catalogo_precos/fornecedor_contatos (src/services/catalogo-sensivel.ts, MCP read_table), so one role matrix holds in DB, UI and connector.
- Project file storage paths start with the project id; access goes through can_access_projeto_arquivos, mirroring the project page rule.
- Catalog pickers (plants, supplies, suppliers) search on the server via buscar_* RPCs capped at 30 rows; never load the whole catalog when a screen opens.
- Profile and access state are fetched once per session and invalidated on logout and password change; server-side checks (RLS, MCP requireAuth) remain the enforcement.
- RLS policies wrap user-constant checks (has_role, has_any_role, is_manager_or_admin, auth.uid()) in (SELECT ...) so they run once per query; row-dependent calls stay per row.
- Caixa audit trail reuses audit_status_changes (acao, antes, depois) fed by the single audit_row_changes trigger; payment keys are masked in it so history never leaks bank data.
- dados_pagamento confirmation is enforced by the dados_pagamento_guard trigger: key changes reset confirmado and only fin1_authorized(true) roles confirm.
- Missing cost center never blocks a ledger insert: fin2_centro_custo flags revisar and inherits cliente_id from projeto; mandatory choice is enforced by Caixa functions and UI.
- Category approval and merge go only through financeiro_categoria_decidir (admin/diretor); categories created by other finance roles are forced to pendente by trigger.
