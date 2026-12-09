CREATE OR REPLACE FUNCTION public.caixa_lista(p_aba text, p_filtros jsonb DEFAULT '{}'::jsonb, p_cursor jsonb DEFAULT NULL::jsonb, p_limite integer DEFAULT 50)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_totais boolean := public.fin1_authorized(true);
  v_lim integer := LEAST(GREATEST(COALESCE(p_limite,50),1),50);
  v_busca text := NULLIF(trim(p_filtros->>'busca'),'');
  v_mes date := NULLIF(p_filtros->>'mes','')::date;
  v_crit text := COALESCE(NULLIF(p_filtros->>'criterio_data',''), CASE WHEN p_aba = 'extrato' THEN 'pagamento' ELSE 'vencimento' END);
  v_col text := COALESCE(NULLIF(p_filtros#>>'{ordem,campo}',''), 'data');
  v_asc boolean;
  v_sem_conta boolean := COALESCE((p_filtros->>'sem_conta')::boolean, false);
  v_sem_dado boolean := COALESCE((p_filtros->>'sem_dado')::boolean, false);
  v_linhas jsonb; v_grupos jsonb; v_cursor jsonb; v_saldos jsonb;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN jsonb_build_object('linhas','[]'::jsonb,'grupos','[]'::jsonb,'cursor',NULL); END IF;
  IF p_aba NOT IN ('pagar','receber','extrato') THEN RAISE EXCEPTION 'Aba inválida.'; END IF;
  IF v_crit NOT IN ('pagamento','vencimento','competencia') THEN RAISE EXCEPTION 'Critério de data inválido.'; END IF;
  IF p_aba = 'extrato' THEN v_col := 'data'; v_asc := false;
  ELSE
    IF v_col NOT IN ('data','favorecido','centro','conta','valor') THEN RAISE EXCEPTION 'Ordenação inválida.'; END IF;
    v_asc := COALESCE(p_filtros#>>'{ordem,dir}', 'asc') <> 'desc';
  END IF;

  CREATE TEMP TABLE IF NOT EXISTS pg_temp.caixa_base2(id uuid, chave date, grupo text, gord int, k text, valor numeric) ON COMMIT DROP;
  TRUNCATE pg_temp.caixa_base2;
  INSERT INTO pg_temp.caixa_base2
  SELECT x.id, x.chave, x.grupo,
    CASE WHEN p_aba = 'extrato' THEN 0 ELSE array_position(ARRAY['vencidos','hoje','proximos_7','depois'], x.grupo) END,
    CASE v_col WHEN 'data' THEN to_char(x.chave,'YYYY-MM-DD') WHEN 'favorecido' THEN x.kfav WHEN 'centro' THEN x.kcen
               WHEN 'conta' THEN x.kcon ELSE lpad(round(x.valor_abs*100)::bigint::text, 18, '0') END,
    x.valor
  FROM (
    SELECT m.id,
      CASE WHEN p_aba <> 'extrato' THEN m.data_vencimento
           WHEN v_crit = 'vencimento' THEN m.data_vencimento
           WHEN v_crit = 'competencia' THEN COALESCE(m.data_movimentacao, m.data_vencimento)
           ELSE COALESCE(m.data_pagamento, m.data_vencimento) END chave,
      CASE WHEN p_aba = 'extrato' AND m.status = 'cancelado' THEN 'cancelados' WHEN p_aba = 'extrato' THEN 'realizados'
           WHEN m.data_vencimento < v_hoje THEN 'vencidos' WHEN m.data_vencimento = v_hoje THEN 'hoje'
           WHEN m.data_vencimento <= v_hoje + 7 THEN 'proximos_7' ELSE 'depois' END grupo,
      lower(COALESCE(f.nome, co.nome, cl.nome, m.descricao, '')) kfav, lower(COALESCE(pr.titulo, a.nome, '')) kcen, lower(COALESCE(fc.nome, '')) kcon,
      m.valor valor_abs,
      CASE WHEN m.status = 'cancelado' THEN NULL WHEN m.tipo = 'saida' THEN -m.valor ELSE m.valor END valor
    FROM public.financeiro_movimentacoes m
    LEFT JOIN public.fornecedores f ON f.id = m.fornecedor_id
    LEFT JOIN public.colaboradores co ON co.id = m.colaborador_id
    LEFT JOIN public.clientes cl ON cl.id = m.cliente_id
    LEFT JOIN public.projetos pr ON pr.id = m.projeto_id
    LEFT JOIN public.areas a ON a.id = m.area_id
    LEFT JOIN public.financeiro_contas fc ON fc.id = m.conta_id
    WHERE (CASE p_aba WHEN 'pagar' THEN m.tipo = 'saida' AND m.status = 'previsto'
                      WHEN 'receber' THEN m.tipo = 'entrada' AND m.status = 'previsto'
                      ELSE (m.status = 'realizado' OR (COALESCE((p_filtros->>'incluir_cancelados')::boolean, false) AND m.status = 'cancelado')) END)
      AND (NULLIF(p_filtros->>'conta_id','') IS NULL OR m.conta_id = (p_filtros->>'conta_id')::uuid)
      AND (NULLIF(p_filtros->>'categoria_id','') IS NULL OR m.categoria_id = (p_filtros->>'categoria_id')::uuid)
      AND (NULLIF(p_filtros->>'area_id','') IS NULL OR m.area_id = (p_filtros->>'area_id')::uuid)
      AND (NULLIF(p_filtros->>'projeto_id','') IS NULL OR m.projeto_id = (p_filtros->>'projeto_id')::uuid)
      AND (NOT COALESCE((p_filtros->>'revisar')::boolean, false) OR m.revisar)
      AND (NOT v_sem_conta OR m.conta_id IS NULL)
      AND (NOT v_sem_dado OR (m.tipo = 'saida' AND (m.fornecedor_id IS NOT NULL OR m.colaborador_id IS NOT NULL) AND (public.fin2_destino(m)).id IS NULL))
      AND (v_busca IS NULL OR m.descricao ILIKE '%'||v_busca||'%' OR f.nome ILIKE '%'||v_busca||'%' OR co.nome ILIKE '%'||v_busca||'%'
           OR cl.nome ILIKE '%'||v_busca||'%' OR pr.titulo ILIKE '%'||v_busca||'%' OR a.nome ILIKE '%'||v_busca||'%')
  ) x
  WHERE (v_mes IS NULL OR p_aba <> 'extrato' OR date_trunc('month', x.chave) = date_trunc('month', v_mes));

  SELECT COALESCE(jsonb_agg(jsonb_build_object('grupo', g.grupo, 'contagem', g.n, 'soma', CASE WHEN v_totais AND g.grupo <> 'cancelados' THEN g.s END) ORDER BY g.ord), '[]'::jsonb)
  INTO v_grupos FROM (
    SELECT grupo, count(*) n, sum(valor) s, array_position(ARRAY['vencidos','hoje','proximos_7','depois','realizados','cancelados'], grupo) ord
    FROM pg_temp.caixa_base2 GROUP BY grupo) g;

  WITH pagina AS (
    SELECT b.*, row_number() OVER (ORDER BY b.gord, CASE WHEN v_asc THEN b.k END ASC, CASE WHEN NOT v_asc THEN b.k END DESC,
                                   CASE WHEN v_asc THEN b.id END ASC, CASE WHEN NOT v_asc THEN b.id END DESC) ordem
    FROM pg_temp.caixa_base2 b
    WHERE (NULLIF(p_filtros->>'grupo','') IS NULL OR b.grupo = p_filtros->>'grupo')
      AND (p_cursor IS NULL OR b.gord > (p_cursor->>'g')::int
           OR (b.gord = (p_cursor->>'g')::int AND CASE WHEN v_asc THEN (b.k, b.id) > (p_cursor->>'k', (p_cursor->>'id')::uuid)
                                                      ELSE (b.k, b.id) < (p_cursor->>'k', (p_cursor->>'id')::uuid) END))
    ORDER BY ordem LIMIT v_lim + 1)
  SELECT COALESCE(jsonb_agg(to_jsonb(l) - 'k' - 'gord' ORDER BY l.ordem), '[]'::jsonb) INTO v_linhas FROM (
    SELECT b.ordem, b.k, b.gord, m.id, m.tipo, m.status, b.grupo, b.chave dia, m.data_vencimento, m.data_pagamento, m.descricao, m.valor, m.revisar,
      m.forma_pagamento, m.parcela_numero, m.parcela_total, m.recorrencia_id,
      COALESCE(f.nome, co.nome, cl.nome) favorecido, COALESCE(pr.titulo, a.nome) centro_custo,
      CASE WHEN m.projeto_id IS NOT NULL THEN 'projeto' WHEN m.area_id IS NOT NULL THEN 'area' END centro_tipo,
      pcl.nome centro_cliente, fc.nome conta, m.conta_id, (m.observacoes IS NOT NULL AND m.observacoes <> '') tem_observacao, m.observacoes,
      (m.documento_path IS NOT NULL OR m.comprovante_path IS NOT NULL) tem_anexo,
      CASE WHEN m.forma_pagamento = 'boleto' AND m.codigo_barras IS NOT NULL THEN 'boleto'
           WHEN d.id IS NULL THEN 'sem_dado' WHEN d.confirmado THEN d.tipo ELSE 'aguardando' END copiar
    FROM pagina b JOIN public.financeiro_movimentacoes m ON m.id = b.id
    LEFT JOIN public.fornecedores f ON f.id = m.fornecedor_id
    LEFT JOIN public.colaboradores co ON co.id = m.colaborador_id
    LEFT JOIN public.clientes cl ON cl.id = m.cliente_id
    LEFT JOIN public.projetos pr ON pr.id = m.projeto_id
    LEFT JOIN public.clientes pcl ON pcl.id = pr.cliente_id
    LEFT JOIN public.areas a ON a.id = m.area_id
    LEFT JOIN public.financeiro_contas fc ON fc.id = m.conta_id
    LEFT JOIN LATERAL (SELECT * FROM public.fin2_destino(m)) d ON true) l;

  IF jsonb_array_length(v_linhas) > v_lim THEN
    v_linhas := v_linhas - v_lim;
    SELECT jsonb_build_object('g', b.gord, 'k', b.k, 'id', b.id) INTO v_cursor FROM pg_temp.caixa_base2 b WHERE b.id = (v_linhas->(v_lim-1)->>'id')::uuid;
  END IF;

  IF v_totais AND p_aba = 'extrato' AND v_crit = 'pagamento' THEN
    SELECT COALESCE(jsonb_object_agg(dd.dia, (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', s->>'id', 'nome', s->>'nome', 'saldo', (s->>'saldo_realizado')::numeric)), '[]'::jsonb)
                                              FROM jsonb_array_elements(public.financeiro_saldos(dd.dia)) s)), '{}'::jsonb)
    INTO v_saldos FROM (SELECT DISTINCT (e->>'dia')::date dia FROM jsonb_array_elements(v_linhas) e WHERE e->>'dia' IS NOT NULL) dd;
  END IF;
  RETURN jsonb_build_object('linhas', v_linhas, 'grupos', v_grupos, 'cursor', v_cursor, 'totais_visiveis', v_totais, 'saldos_dia', v_saldos);
END $function$;

CREATE OR REPLACE FUNCTION public.caixa_resumo(p_mes date DEFAULT NULL::date)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_tot boolean := public.fin1_authorized(true);
  v_ini date; v_fim date; v_ant date; v_out jsonb; v_saldos jsonb; v_prev jsonb; v_inicio jsonb;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN NULL; END IF;
  v_ini := date_trunc('month', COALESCE(p_mes, v_hoje))::date;
  v_fim := (v_ini + interval '1 month' - interval '1 day')::date;
  v_ant := (v_ini - interval '1 month')::date;

  WITH ab AS (
    SELECT m.*, CASE WHEN m.data_vencimento < v_hoje THEN 'vencidos' WHEN m.data_vencimento = v_hoje THEN 'hoje'
                     WHEN m.data_vencimento <= v_hoje + 7 THEN 'proximos_7' ELSE 'depois' END grupo
    FROM public.financeiro_movimentacoes m WHERE m.status = 'previsto'
  ), fila AS (SELECT t.tipo, t.fila FROM (VALUES ('saida','pagar'),('entrada','receber')) t(tipo, fila))
  SELECT jsonb_build_object(
    'mes', v_ini, 'totais_visiveis', v_tot,
    'filas', (SELECT jsonb_object_agg(f.fila, jsonb_build_object(
        'vencidos', (SELECT count(*) FROM ab WHERE ab.tipo = f.tipo AND grupo = 'vencidos'),
        'hoje', (SELECT count(*) FROM ab WHERE ab.tipo = f.tipo AND grupo = 'hoje'),
        'proximos_7', (SELECT count(*) FROM ab WHERE ab.tipo = f.tipo AND grupo = 'proximos_7'),
        'somas', CASE WHEN v_tot THEN (SELECT jsonb_object_agg(g, s) FROM (SELECT grupo g, sum(valor) s FROM ab WHERE ab.tipo = f.tipo GROUP BY grupo) x) END,
        'exige', (SELECT COALESCE(jsonb_agg(i ORDER BY i.data_vencimento, i.id), '[]'::jsonb) FROM (
            SELECT ab.id, ab.grupo, ab.data_vencimento, ab.descricao, ab.valor, ab.revisar,
                   COALESCE(fo.nome, co.nome, cl.nome) favorecido, COALESCE(pr.titulo, a.nome) centro_custo
            FROM ab LEFT JOIN public.fornecedores fo ON fo.id = ab.fornecedor_id LEFT JOIN public.colaboradores co ON co.id = ab.colaborador_id
            LEFT JOIN public.clientes cl ON cl.id = ab.cliente_id LEFT JOIN public.projetos pr ON pr.id = ab.projeto_id LEFT JOIN public.areas a ON a.id = ab.area_id
            WHERE ab.tipo = f.tipo AND ab.grupo IN ('vencidos','hoje') ORDER BY ab.data_vencimento, ab.id LIMIT 5) i)
      )) FROM fila f),
    'pendencias', jsonb_build_object(
        'a_revisar', (SELECT count(*) FROM public.financeiro_movimentacoes WHERE status <> 'cancelado' AND revisar),
        'sem_conta', (SELECT count(*) FROM ab WHERE conta_id IS NULL),
        'favorecido_sem_dado', (SELECT count(*) FROM ab WHERE ab.tipo = 'saida' AND (ab.fornecedor_id IS NOT NULL OR ab.colaborador_id IS NOT NULL)
                                 AND (SELECT (public.fin2_destino(mm)).id FROM public.financeiro_movimentacoes mm WHERE mm.id = ab.id) IS NULL)),
    'realizados_mes', (SELECT count(*) FROM public.financeiro_movimentacoes WHERE status = 'realizado' AND data_pagamento BETWEEN v_ini AND v_fim)
  ) INTO v_out;

  IF v_tot THEN
    v_saldos := public.financeiro_saldos(v_hoje);
    v_prev := public.financeiro_saldos(v_fim);
    v_inicio := public.financeiro_saldos(v_ini - 1);
    v_out := v_out || jsonb_build_object(
      'saldo_por_empresa', (SELECT COALESCE(jsonb_agg(jsonb_build_object('empresa', e, 'saldo', s, 'contas', cs) ORDER BY o), '[]'::jsonb) FROM (
          SELECT COALESCE(c.empresa, CASE WHEN c.titular = 'PF' THEN 'Pessoa física' END, 'Outras') e, sum((x->>'saldo_realizado')::numeric) s, min(c.ordem) o,
                 jsonb_agg(jsonb_build_object('id', c.id, 'nome', c.nome, 'saldo', (x->>'saldo_realizado')::numeric) ORDER BY c.ordem) cs
          FROM jsonb_array_elements(v_saldos) x JOIN public.financeiro_contas c ON c.id = (x->>'id')::uuid
          GROUP BY COALESCE(c.empresa, CASE WHEN c.titular = 'PF' THEN 'Pessoa física' END, 'Outras')) z),
      'previsto_fim_mes', (SELECT sum((x->>'saldo_previsto')::numeric) FROM jsonb_array_elements(v_prev) x),
      'saldo_inicio_mes', (SELECT sum((x->>'saldo_realizado')::numeric) FROM jsonb_array_elements(v_inicio) x),
      'saldo_hoje', (SELECT sum((x->>'saldo_realizado')::numeric) FROM jsonb_array_elements(v_saldos) x),
      'entradas_mes', (SELECT COALESCE(sum(valor),0) FROM public.financeiro_movimentacoes WHERE status = 'realizado' AND tipo = 'entrada' AND transferencia_id IS NULL AND data_pagamento BETWEEN v_ini AND v_fim),
      'saidas_mes', (SELECT COALESCE(sum(valor),0) FROM public.financeiro_movimentacoes WHERE status = 'realizado' AND tipo = 'saida' AND transferencia_id IS NULL AND data_pagamento BETWEEN v_ini AND v_fim),
      'resultado_competencia', (SELECT COALESCE(sum(CASE WHEN tipo = 'entrada' THEN valor ELSE -valor END),0) FROM public.financeiro_movimentacoes
                                WHERE status <> 'cancelado' AND transferencia_id IS NULL AND data_movimentacao BETWEEN v_ini AND v_fim),
      'competencia', (SELECT jsonb_build_object(
            'entradas', COALESCE(sum(valor) FILTER (WHERE tipo = 'entrada' AND data_movimentacao BETWEEN v_ini AND v_fim),0),
            'saidas', COALESCE(sum(valor) FILTER (WHERE tipo = 'saida' AND data_movimentacao BETWEEN v_ini AND v_fim),0),
            'resultado_anterior', COALESCE(sum(CASE WHEN tipo = 'entrada' THEN valor ELSE -valor END) FILTER (WHERE data_movimentacao BETWEEN v_ant AND v_ini - 1),0))
          FROM public.financeiro_movimentacoes WHERE status <> 'cancelado' AND transferencia_id IS NULL AND data_movimentacao BETWEEN v_ant AND v_fim),
      'por_empresa', (SELECT COALESCE(jsonb_agg(jsonb_build_object('nome', e, 'entradas', en, 'saidas', sa) ORDER BY o), '[]'::jsonb) FROM (
          SELECT COALESCE(c.empresa, CASE WHEN c.titular = 'PF' THEN 'Pessoa física' END, 'Sem conta') e, min(COALESCE(c.ordem, 99)) o,
                 COALESCE(sum(m.valor) FILTER (WHERE m.tipo = 'entrada'),0) en, COALESCE(sum(m.valor) FILTER (WHERE m.tipo = 'saida'),0) sa
          FROM public.financeiro_movimentacoes m LEFT JOIN public.financeiro_contas c ON c.id = m.conta_id
          WHERE m.status <> 'cancelado' AND m.transferencia_id IS NULL AND m.data_movimentacao BETWEEN v_ini AND v_fim
          GROUP BY 1) z),
      'por_projeto', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nome', nome, 'cliente', cliente, 'entradas', en, 'saidas', sa) ORDER BY sa + en DESC), '[]'::jsonb) FROM (
          SELECT pr.id, pr.titulo nome, cl.nome cliente,
                 COALESCE(sum(m.valor) FILTER (WHERE m.tipo = 'entrada'),0) en, COALESCE(sum(m.valor) FILTER (WHERE m.tipo = 'saida'),0) sa
          FROM public.financeiro_movimentacoes m JOIN public.projetos pr ON pr.id = m.projeto_id LEFT JOIN public.clientes cl ON cl.id = pr.cliente_id
          WHERE m.status <> 'cancelado' AND m.transferencia_id IS NULL AND m.data_movimentacao BETWEEN v_ini AND v_fim
          GROUP BY pr.id, pr.titulo, cl.nome ORDER BY sum(m.valor) DESC LIMIT 8) z),
      'por_categoria', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nome', nome, 'tipo', tipo, 'valor', v) ORDER BY v DESC), '[]'::jsonb) FROM (
          SELECT k.id, k.nome, m.tipo, sum(m.valor) v
          FROM public.financeiro_movimentacoes m JOIN public.financeiro_categorias k ON k.id = m.categoria_id
          WHERE m.status <> 'cancelado' AND m.transferencia_id IS NULL AND m.data_movimentacao BETWEEN v_ini AND v_fim
          GROUP BY k.id, k.nome, m.tipo ORDER BY sum(m.valor) DESC LIMIT 10) z),
      'atrasos', (SELECT jsonb_build_object(
            'pagar', jsonb_build_object('contagem', count(*) FILTER (WHERE tipo = 'saida'), 'soma', COALESCE(sum(valor) FILTER (WHERE tipo = 'saida'),0), 'mais_antigo', min(data_vencimento) FILTER (WHERE tipo = 'saida')),
            'receber', jsonb_build_object('contagem', count(*) FILTER (WHERE tipo = 'entrada'), 'soma', COALESCE(sum(valor) FILTER (WHERE tipo = 'entrada'),0), 'mais_antigo', min(data_vencimento) FILTER (WHERE tipo = 'entrada')))
          FROM public.financeiro_movimentacoes WHERE status = 'previsto' AND data_vencimento < v_hoje),
      'aprovacoes', jsonb_build_object(
          'dados_pagamento', (SELECT count(*) FROM public.dados_pagamento WHERE ativo AND NOT confirmado AND recusado_em IS NULL),
          'categorias', (SELECT count(*) FROM public.financeiro_categorias WHERE status = 'pendente')));
  ELSE
    v_out := v_out || jsonb_build_object('saldo_por_empresa', NULL, 'previsto_fim_mes', NULL, 'saldo_inicio_mes', NULL, 'saldo_hoje', NULL,
      'entradas_mes', NULL, 'saidas_mes', NULL, 'resultado_competencia', NULL, 'competencia', NULL, 'por_empresa', NULL,
      'por_projeto', NULL, 'por_categoria', NULL, 'atrasos', NULL, 'aprovacoes', NULL);
  END IF;
  RETURN v_out;
END $function$;