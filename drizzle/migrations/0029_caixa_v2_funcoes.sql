-- Allowed write keys in the single cash engine: new V2 fields in, legacy categoria out.
DO $do$
DECLARE v_def text;
BEGIN
  SELECT pg_get_functiondef('public.financeiro_operar(text,jsonb,uuid[],text,boolean)'::regprocedure) INTO v_def;
  IF position('''tipo'',''categoria'',''descricao''' in v_def) = 0 THEN RAISE EXCEPTION 'financeiro_operar key list not found'; END IF;
  v_def := replace(v_def, '''tipo'',''categoria'',''descricao''', '''tipo'',''descricao''');
  v_def := replace(v_def, '''conta_destino_id'',''meses''', '''conta_destino_id'',''dados_pagamento_id'',''parcela_numero'',''parcela_total'',''numero_documento'',''codigo_barras'',''documento_path'',''meses''');
  EXECUTE v_def;
END $do$;

ALTER TABLE public.financeiro_movimentacoes ADD CONSTRAINT fin_mov_um_centro CHECK (projeto_id IS NULL OR area_id IS NULL) NOT VALID;
CREATE INDEX IF NOT EXISTS fin_mov_aberto_venc_idx ON public.financeiro_movimentacoes (data_vencimento, id) WHERE status = 'previsto';
CREATE INDEX IF NOT EXISTS fin_mov_descricao_trgm ON public.financeiro_movimentacoes USING gin (descricao gin_trgm_ops);

-- Audit never stores the payment destination snapshot in clear.
DO $do$
DECLARE v_def text;
BEGIN
  SELECT pg_get_functiondef('public.audit_row_changes()'::regprocedure) INTO v_def;
  v_def := replace(v_def, 'v_new jsonb := CASE WHEN TG_OP IN (''INSERT'',''UPDATE'') THEN to_jsonb(NEW) END;',
    'v_new jsonb := CASE WHEN TG_OP IN (''INSERT'',''UPDATE'') THEN to_jsonb(NEW) - ''destino_pagamento_snapshot'' END;');
  v_def := replace(v_def, 'v_old jsonb := CASE WHEN TG_OP IN (''UPDATE'',''DELETE'') THEN to_jsonb(OLD) END;',
    'v_old jsonb := CASE WHEN TG_OP IN (''UPDATE'',''DELETE'') THEN to_jsonb(OLD) - ''destino_pagamento_snapshot'' END;');
  IF position('destino_pagamento_snapshot' in v_def) = 0 THEN RAISE EXCEPTION 'audit_row_changes not patched'; END IF;
  EXECUTE v_def;
END $do$;

-- Payment destination resolution shared by copy and settlement.
CREATE OR REPLACE FUNCTION public.fin2_destino(p_mov public.financeiro_movimentacoes)
RETURNS public.dados_pagamento LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT d.* FROM public.dados_pagamento d
  WHERE d.ativo AND (d.id = p_mov.dados_pagamento_id
     OR (p_mov.dados_pagamento_id IS NULL AND d.principal AND (
          (p_mov.fornecedor_id IS NOT NULL AND d.fornecedor_id = p_mov.fornecedor_id)
       OR (p_mov.colaborador_id IS NOT NULL AND d.colaborador_id = p_mov.colaborador_id))))
  ORDER BY (d.id = p_mov.dados_pagamento_id) DESC NULLS LAST LIMIT 1
$$;
REVOKE EXECUTE ON FUNCTION public.fin2_destino(public.financeiro_movimentacoes) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.fin2_snapshot_baixa() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d public.dados_pagamento;
BEGIN
  IF NEW.tipo = 'saida' AND NEW.status = 'realizado' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'realizado') THEN
    d := public.fin2_destino(NEW);
    IF NEW.dados_pagamento_id IS NOT NULL AND (d.id IS NULL OR NOT d.confirmado) THEN
      RAISE EXCEPTION 'Dado de pagamento aguardando confirmação de admin ou diretor.';
    END IF;
    IF d.id IS NOT NULL AND d.confirmado THEN
      NEW.dados_pagamento_id := d.id;
      NEW.destino_pagamento_snapshot := jsonb_build_object('tipo', d.tipo, 'tipo_chave', d.tipo_chave, 'chave_pix', d.chave_pix,
        'banco', d.banco, 'agencia', d.agencia, 'conta', d.conta, 'tipo_conta', d.tipo_conta, 'titular', d.titular,
        'documento_titular', d.documento_titular, 'apelido', d.apelido, 'confirmado_em', d.confirmado_em, 'gravado_em', now());
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.fin2_snapshot_baixa() FROM public, anon, authenticated;
CREATE TRIGGER fin2_snapshot_baixa BEFORE INSERT OR UPDATE ON public.financeiro_movimentacoes FOR EACH ROW EXECUTE FUNCTION public.fin2_snapshot_baixa();

-- Cost center rule for human entries (imports and stock only get revisar).
CREATE OR REPLACE FUNCTION public.fin2_centro_ok(p jsonb) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NULLIF(p->>'projeto_id','') IS NOT NULL OR NULLIF(p->>'area_id','') IS NOT NULL
      OR NULLIF(p->>'transferencia_id','') IS NOT NULL OR NULLIF(p->>'conta_destino_id','') IS NOT NULL
      OR COALESCE(p->>'origem','manual') IN ('importacao','extrato')
      OR EXISTS (SELECT 1 FROM public.financeiro_categorias c WHERE c.id = NULLIF(p->>'categoria_id','')::uuid AND c.nome = 'Pessoal, fora da empresa')
$$;

CREATE OR REPLACE FUNCTION public.caixa_lista(p_aba text, p_filtros jsonb DEFAULT '{}'::jsonb, p_cursor jsonb DEFAULT NULL, p_limite integer DEFAULT 50)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_totais boolean := public.fin1_authorized(true);
  v_lim integer := LEAST(GREATEST(COALESCE(p_limite,50),1),50);
  v_busca text := NULLIF(trim(p_filtros->>'busca'),'');
  v_mes date := NULLIF(p_filtros->>'mes','')::date;
  v_linhas jsonb; v_grupos jsonb; v_cursor jsonb;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN jsonb_build_object('linhas','[]'::jsonb,'grupos','[]'::jsonb,'cursor',NULL); END IF;
  IF p_aba NOT IN ('pagar','receber','extrato') THEN RAISE EXCEPTION 'Aba inválida.'; END IF;

  CREATE TEMP TABLE IF NOT EXISTS pg_temp.caixa_base(id uuid, chave date, grupo text, valor numeric) ON COMMIT DROP;
  TRUNCATE pg_temp.caixa_base;
  INSERT INTO pg_temp.caixa_base
  SELECT m.id,
    CASE WHEN p_aba = 'extrato' THEN COALESCE(m.data_pagamento, m.data_vencimento) ELSE m.data_vencimento END,
    CASE WHEN p_aba = 'extrato' THEN 'realizados'
         WHEN m.data_vencimento < v_hoje THEN 'vencidos' WHEN m.data_vencimento = v_hoje THEN 'hoje'
         WHEN m.data_vencimento <= v_hoje + 7 THEN 'proximos_7' ELSE 'depois' END,
    CASE WHEN m.tipo = 'saida' THEN -m.valor ELSE m.valor END
  FROM public.financeiro_movimentacoes m
  LEFT JOIN public.fornecedores f ON f.id = m.fornecedor_id
  LEFT JOIN public.colaboradores co ON co.id = m.colaborador_id
  LEFT JOIN public.clientes cl ON cl.id = m.cliente_id
  LEFT JOIN public.projetos pr ON pr.id = m.projeto_id
  LEFT JOIN public.areas a ON a.id = m.area_id
  WHERE (CASE p_aba WHEN 'pagar' THEN m.tipo = 'saida' AND m.status = 'previsto'
                    WHEN 'receber' THEN m.tipo = 'entrada' AND m.status = 'previsto'
                    ELSE m.status = 'realizado' END)
    AND (NULLIF(p_filtros->>'conta_id','') IS NULL OR m.conta_id = (p_filtros->>'conta_id')::uuid)
    AND (NULLIF(p_filtros->>'categoria_id','') IS NULL OR m.categoria_id = (p_filtros->>'categoria_id')::uuid)
    AND (NULLIF(p_filtros->>'area_id','') IS NULL OR m.area_id = (p_filtros->>'area_id')::uuid)
    AND (NULLIF(p_filtros->>'projeto_id','') IS NULL OR m.projeto_id = (p_filtros->>'projeto_id')::uuid)
    AND (NOT COALESCE((p_filtros->>'revisar')::boolean, false) OR m.revisar)
    AND (v_mes IS NULL OR date_trunc('month', CASE WHEN p_aba = 'extrato' THEN COALESCE(m.data_pagamento, m.data_vencimento) ELSE m.data_vencimento END) = date_trunc('month', v_mes))
    AND (v_busca IS NULL OR m.descricao ILIKE '%'||v_busca||'%' OR f.nome ILIKE '%'||v_busca||'%' OR co.nome ILIKE '%'||v_busca||'%'
         OR cl.nome ILIKE '%'||v_busca||'%' OR pr.titulo ILIKE '%'||v_busca||'%' OR a.nome ILIKE '%'||v_busca||'%');

  SELECT COALESCE(jsonb_agg(jsonb_build_object('grupo', g.grupo, 'contagem', g.n, 'soma', CASE WHEN v_totais THEN g.s END) ORDER BY g.ord), '[]'::jsonb)
  INTO v_grupos FROM (
    SELECT grupo, count(*) n, sum(valor) s, array_position(ARRAY['vencidos','hoje','proximos_7','depois','realizados'], grupo) ord
    FROM pg_temp.caixa_base GROUP BY grupo) g;

  WITH pagina AS (
    SELECT b.* FROM pg_temp.caixa_base b
    WHERE (NULLIF(p_filtros->>'grupo','') IS NULL OR b.grupo = p_filtros->>'grupo')
      AND (p_cursor IS NULL OR (CASE WHEN p_aba = 'extrato'
            THEN (b.chave, b.id) < ((p_cursor->>'chave')::date, (p_cursor->>'id')::uuid)
            ELSE (b.chave, b.id) > ((p_cursor->>'chave')::date, (p_cursor->>'id')::uuid) END))
    ORDER BY CASE WHEN p_aba = 'extrato' THEN NULL ELSE b.chave END ASC, CASE WHEN p_aba = 'extrato' THEN b.chave END DESC,
             CASE WHEN p_aba = 'extrato' THEN NULL ELSE b.id END ASC, CASE WHEN p_aba = 'extrato' THEN b.id END DESC
    LIMIT v_lim + 1)
  SELECT COALESCE(jsonb_agg(l ORDER BY l.ordem), '[]'::jsonb) INTO v_linhas FROM (
    SELECT row_number() OVER () ordem, m.id, m.tipo, m.status, b.grupo, m.data_vencimento, m.data_pagamento, m.descricao, m.valor, m.revisar,
      m.forma_pagamento, m.parcela_numero, m.parcela_total, m.recorrencia_id,
      COALESCE(f.nome, co.nome, cl.nome) favorecido, COALESCE(pr.titulo, a.nome) centro_custo,
      CASE WHEN m.projeto_id IS NOT NULL THEN 'projeto' WHEN m.area_id IS NOT NULL THEN 'area' END centro_tipo,
      fc.nome conta, (m.observacoes IS NOT NULL AND m.observacoes <> '') tem_observacao, m.observacoes,
      (m.documento_path IS NOT NULL OR m.comprovante_path IS NOT NULL) tem_anexo,
      CASE WHEN m.forma_pagamento = 'boleto' AND m.codigo_barras IS NOT NULL THEN 'boleto'
           WHEN d.id IS NULL THEN 'sem_dado' WHEN d.confirmado THEN d.tipo ELSE 'aguardando' END copiar
    FROM pagina b JOIN public.financeiro_movimentacoes m ON m.id = b.id
    LEFT JOIN public.fornecedores f ON f.id = m.fornecedor_id
    LEFT JOIN public.colaboradores co ON co.id = m.colaborador_id
    LEFT JOIN public.clientes cl ON cl.id = m.cliente_id
    LEFT JOIN public.projetos pr ON pr.id = m.projeto_id
    LEFT JOIN public.areas a ON a.id = m.area_id
    LEFT JOIN public.financeiro_contas fc ON fc.id = m.conta_id
    LEFT JOIN LATERAL (SELECT * FROM public.fin2_destino(m)) d ON true
    ORDER BY CASE WHEN p_aba = 'extrato' THEN NULL ELSE b.chave END ASC, CASE WHEN p_aba = 'extrato' THEN b.chave END DESC,
             CASE WHEN p_aba = 'extrato' THEN NULL ELSE b.id END ASC, CASE WHEN p_aba = 'extrato' THEN b.id END DESC) l;

  IF jsonb_array_length(v_linhas) > v_lim THEN
    v_linhas := v_linhas - v_lim;
    SELECT jsonb_build_object('chave', b.chave, 'id', b.id) INTO v_cursor FROM pg_temp.caixa_base b WHERE b.id = (v_linhas->(v_lim-1)->>'id')::uuid;
  END IF;
  RETURN jsonb_build_object('linhas', v_linhas, 'grupos', v_grupos, 'cursor', v_cursor, 'totais_visiveis', v_totais);
END $$;

CREATE OR REPLACE FUNCTION public.caixa_detalhe(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE m public.financeiro_movimentacoes; d public.dados_pagamento; v jsonb;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN NULL; END IF;
  SELECT * INTO m FROM public.financeiro_movimentacoes WHERE id = p_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  d := public.fin2_destino(m);
  v := to_jsonb(m) - 'destino_pagamento_snapshot' - 'categoria';
  RETURN jsonb_build_object('lancamento', v,
    'dado_pagamento', CASE WHEN d.id IS NULL THEN NULL ELSE jsonb_build_object('id', d.id, 'tipo', d.tipo, 'tipo_chave', d.tipo_chave,
       'apelido', d.apelido, 'banco', d.banco, 'titular', d.titular, 'confirmado', d.confirmado,
       'final', right(COALESCE(d.chave_pix, d.conta, ''), 4)) END,
    'documentos', jsonb_build_object('documento_path', m.documento_path, 'comprovante_path', m.comprovante_path,
       'numero_documento', m.numero_documento, 'tem_codigo_barras', m.codigo_barras IS NOT NULL),
    'historico', COALESCE((SELECT jsonb_agg(jsonb_build_object('quando', h.changed_at, 'quem', h.changed_by_nome, 'acao', COALESCE(h.acao, 'status'),
       'antes', COALESCE(h.antes, to_jsonb(h.status_anterior)), 'depois', COALESCE(h.depois, to_jsonb(h.status_novo)), 'motivo', h.metadata->>'motivo') ORDER BY h.changed_at DESC)
       FROM public.audit_status_changes h WHERE h.entity_table = 'financeiro_movimentacoes' AND h.entity_id = p_id), '[]'::jsonb));
END $$;

CREATE OR REPLACE FUNCTION public.caixa_catalogos() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN NULL; END IF;
  RETURN jsonb_build_object(
    'contas', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nome', nome, 'empresa', empresa, 'banco', banco, 'ativo', ativo) ORDER BY ativo DESC, ordem, nome), '[]'::jsonb) FROM public.financeiro_contas),
    'categorias', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nome', nome, 'tipo', tipo, 'grupo', grupo, 'status', status) ORDER BY tipo, ordem, nome), '[]'::jsonb) FROM public.financeiro_categorias WHERE ativo AND status <> 'mesclada'),
    'areas', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nome', nome) ORDER BY ordem, nome), '[]'::jsonb) FROM public.areas WHERE ativo),
    'projetos', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', p.id, 'titulo', p.titulo, 'tipo', p.tipo, 'cliente_id', p.cliente_id, 'cliente', c.nome) ORDER BY p.titulo), '[]'::jsonb)
                 FROM public.projetos p LEFT JOIN public.clientes c ON c.id = p.cliente_id WHERE p.status IN ('aprovado','em_execucao')));
END $$;

CREATE OR REPLACE FUNCTION public.caixa_copiar_pagamento(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE m public.financeiro_movimentacoes; d public.dados_pagamento;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RAISE EXCEPTION 'Sem acesso ao financeiro.' USING ERRCODE='42501'; END IF;
  SELECT * INTO m FROM public.financeiro_movimentacoes WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Lançamento não encontrado.'; END IF;
  IF m.forma_pagamento = 'boleto' AND m.codigo_barras IS NOT NULL THEN
    RETURN jsonb_build_object('status', 'ok', 'tipo', 'boleto', 'texto', m.codigo_barras);
  END IF;
  d := public.fin2_destino(m);
  IF d.id IS NULL THEN RETURN jsonb_build_object('status', 'sem_dado'); END IF;
  IF NOT d.confirmado THEN RETURN jsonb_build_object('status', 'aguardando'); END IF;
  RETURN jsonb_build_object('status', 'ok', 'tipo', d.tipo, 'texto',
    CASE WHEN d.tipo = 'pix' THEN d.chave_pix
         ELSE concat_ws(' ', 'Banco', d.banco, 'Ag.', d.agencia, 'Conta', d.conta, NULLIF(d.tipo_conta,''), 'Titular', d.titular, d.documento_titular) END);
END $$;

CREATE OR REPLACE FUNCTION public.caixa_sugestoes(p jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_forn uuid := NULLIF(p->>'fornecedor_id','')::uuid; v_colab uuid := NULLIF(p->>'colaborador_id','')::uuid;
  v_ult record; v_proj uuid; v_area uuid; v_origem text; v_venc date := NULLIF(p->>'data_vencimento','')::date; v_desc text := lower(COALESCE(p->>'descricao',''));
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN NULL; END IF;
  SELECT categoria_id, conta_id, forma_pagamento INTO v_ult FROM public.financeiro_movimentacoes
   WHERE status <> 'cancelado' AND ((v_forn IS NOT NULL AND fornecedor_id = v_forn) OR (v_colab IS NOT NULL AND colaborador_id = v_colab))
   ORDER BY created_at DESC LIMIT 1;
  IF NULLIF(p->>'parcela_id','') IS NOT NULL THEN
    SELECT projeto_id INTO v_proj FROM public.financeiro_parcelas WHERE id = (p->>'parcela_id')::uuid; v_origem := 'origem';
  ELSIF NULLIF(p->>'projeto_origem_id','') IS NOT NULL THEN
    v_proj := (p->>'projeto_origem_id')::uuid; v_origem := 'origem';
  ELSIF NULLIF(p->>'recorrencia_id','') IS NOT NULL THEN
    SELECT projeto_id, area_id INTO v_proj, v_area FROM public.financeiro_movimentacoes WHERE recorrencia_id = (p->>'recorrencia_id')::uuid ORDER BY data_vencimento LIMIT 1; v_origem := 'serie';
  ELSIF v_colab IS NOT NULL THEN
    SELECT area_id INTO v_area FROM public.colaboradores WHERE id = v_colab; v_origem := CASE WHEN v_area IS NULL THEN NULL ELSE 'colaborador' END;
  ELSIF length(v_desc) >= 4 THEN
    SELECT id INTO v_proj FROM public.projetos WHERE status IN ('aprovado','em_execucao') AND length(titulo) >= 4 AND position(lower(titulo) in v_desc) > 0 ORDER BY length(titulo) DESC LIMIT 1;
    v_origem := CASE WHEN v_proj IS NULL THEN NULL ELSE 'descricao' END;
  END IF;
  RETURN jsonb_build_object('categoria_id', v_ult.categoria_id, 'conta_id', v_ult.conta_id, 'forma_pagamento', v_ult.forma_pagamento,
    'projeto_id', v_proj, 'area_id', CASE WHEN v_proj IS NULL THEN v_area END, 'centro_sugerido_por', v_origem,
    'competencia', CASE WHEN v_venc IS NULL THEN NULL ELSE date_trunc('month', v_venc)::date END);
END $$;

CREATE OR REPLACE FUNCTION public.caixa_lote(p_linhas jsonb, p_confirmado boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE l jsonb; i integer := 0; v_prev jsonb := '[]'::jsonb; v_dup boolean; v_sel boolean; v_out jsonb := '[]'::jsonb; v_linha jsonb;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RAISE EXCEPTION 'Sem acesso ao financeiro.' USING ERRCODE='42501'; END IF;
  IF jsonb_typeof(p_linhas) <> 'array' OR jsonb_array_length(p_linhas) = 0 OR jsonb_array_length(p_linhas) > 200 THEN RAISE EXCEPTION 'Envie de 1 a 200 linhas.'; END IF;
  FOR l IN SELECT value FROM jsonb_array_elements(p_linhas) LOOP
    i := i + 1;
    v_dup := EXISTS (SELECT 1 FROM public.financeiro_movimentacoes m WHERE m.status <> 'cancelado'
               AND m.valor = (l->>'valor')::numeric AND m.data_vencimento = NULLIF(l->>'data_vencimento','')::date
               AND ((NULLIF(l->>'fornecedor_id','') IS NOT NULL AND m.fornecedor_id = (l->>'fornecedor_id')::uuid)
                 OR (NULLIF(l->>'colaborador_id','') IS NOT NULL AND m.colaborador_id = (l->>'colaborador_id')::uuid)
                 OR (NULLIF(l->>'cliente_id','') IS NOT NULL AND m.cliente_id = (l->>'cliente_id')::uuid)))
          OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_prev) x WHERE x->>'valor' = l->>'valor' AND x->>'data_vencimento' = l->>'data_vencimento'
               AND COALESCE(x->>'fornecedor_id', x->>'colaborador_id', x->>'cliente_id', '') = COALESCE(l->>'fornecedor_id', l->>'colaborador_id', l->>'cliente_id', '')
               AND COALESCE(l->>'fornecedor_id', l->>'colaborador_id', l->>'cliente_id') IS NOT NULL);
    v_prev := v_prev || jsonb_build_array(l);
    v_sel := CASE WHEN l ? 'selecionado' THEN (l->>'selecionado')::boolean ELSE NOT v_dup END;
    IF NOT p_confirmado THEN
      v_out := v_out || jsonb_build_array(jsonb_build_object('linha', i, 'possivel_duplicado', v_dup, 'selecionado', NOT v_dup, 'falta_centro', NOT public.fin2_centro_ok(l)));
    ELSIF v_sel THEN
      IF NOT public.fin2_centro_ok(l) THEN RAISE EXCEPTION 'Linha %: escolha um projeto ou uma área.', i; END IF;
      v_linha := l - 'selecionado';
      v_out := v_out || jsonb_build_array(jsonb_build_object('linha', i, 'resultado', public.financeiro_operar('salvar', v_linha, '{}', 'Lançar vários', true)));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('confirmado', p_confirmado, 'linhas', v_out);
END $$;

CREATE OR REPLACE FUNCTION public.caixa_parcelar(p_dados jsonb, p_modo text, p_vezes integer DEFAULT NULL, p_ate date DEFAULT NULL, p_confirmado boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_total bigint; v_base bigint; v_venc date := (p_dados->>'data_vencimento')::date; v_rec uuid := gen_random_uuid();
  v_prev jsonb := '[]'::jsonb; v_res jsonb := '[]'::jsonb; v_meses integer; i integer; v_val numeric; v_linha jsonb;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RAISE EXCEPTION 'Sem acesso ao financeiro.' USING ERRCODE='42501'; END IF;
  IF v_venc IS NULL THEN RAISE EXCEPTION 'Informe o vencimento.'; END IF;
  IF NOT public.fin2_centro_ok(p_dados) THEN RAISE EXCEPTION 'Escolha um projeto ou uma área.'; END IF;
  IF p_modo = 'parcelar' THEN
    IF p_vezes IS NULL OR p_vezes < 2 OR p_vezes > 120 THEN RAISE EXCEPTION 'Parcele de 2 a 120 vezes.'; END IF;
    v_total := round((p_dados->>'valor')::numeric * 100);
    v_base := v_total / p_vezes;
    IF v_base < 1 THEN RAISE EXCEPTION 'Valor pequeno demais para parcelar.'; END IF;
    FOR i IN 1..p_vezes LOOP
      v_val := (CASE WHEN i = p_vezes THEN v_total - v_base * (p_vezes - 1) ELSE v_base END)::numeric / 100;
      v_linha := (p_dados - 'meses') || jsonb_build_object('valor', v_val, 'parcela_numero', i, 'parcela_total', p_vezes, 'recorrencia_id', v_rec, 'status', 'previsto',
        'data_vencimento', (v_venc + make_interval(months => i - 1))::date,
        'data_movimentacao', (COALESCE(NULLIF(p_dados->>'data_movimentacao','')::date, date_trunc('month', v_venc)::date) + make_interval(months => i - 1))::date);
      v_prev := v_prev || jsonb_build_array(jsonb_build_object('parcela', i||'/'||p_vezes, 'valor', v_val, 'data_vencimento', v_linha->>'data_vencimento'));
      IF p_confirmado THEN v_res := v_res || public.financeiro_operar('salvar', v_linha, '{}', 'Parcelamento', true); END IF;
    END LOOP;
  ELSIF p_modo = 'repetir' THEN
    IF p_ate IS NULL OR p_ate < v_venc THEN RAISE EXCEPTION 'Informe até quando repetir.'; END IF;
    v_meses := (extract(year from age(p_ate, v_venc)) * 12 + extract(month from age(p_ate, v_venc)))::integer + 1;
    IF v_meses > 120 THEN RAISE EXCEPTION 'Repita por no máximo 120 meses.'; END IF;
    FOR i IN 1..v_meses LOOP v_prev := v_prev || jsonb_build_array(jsonb_build_object('mes', i, 'valor', (p_dados->>'valor')::numeric, 'data_vencimento', (v_venc + make_interval(months => i - 1))::date)); END LOOP;
    IF p_confirmado THEN
      v_res := public.financeiro_operar('recorrencia', p_dados || jsonb_build_object('meses', v_meses, 'data_movimentacao', COALESCE(NULLIF(p_dados->>'data_movimentacao',''), date_trunc('month', v_venc)::date::text)), '{}', 'Repetir todo mês', true);
    END IF;
  ELSE RAISE EXCEPTION 'Modo inválido.';
  END IF;
  RETURN jsonb_build_object('confirmado', p_confirmado, 'previa', v_prev, 'resultado', v_res);
END $$;

CREATE OR REPLACE FUNCTION public.caixa_parecidos(p_tipo text, p_nome text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE q text := public.norm_catalogo(COALESCE(p_nome,''));
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN '[]'::jsonb; END IF;
  IF length(q) < 2 THEN RETURN '[]'::jsonb; END IF;
  IF p_tipo = 'fornecedor' THEN
    RETURN COALESCE((SELECT jsonb_agg(x) FROM (SELECT f.id, f.nome, f.nome_alternativo,
      GREATEST(similarity(public.norm_catalogo(f.nome), q), similarity(public.norm_catalogo(COALESCE(f.nome_alternativo,'')), q),
               COALESCE((SELECT max(similarity(a.apelido_norm, q)) FROM public.catalogo_apelidos a WHERE a.tipo = 'fornecedor' AND a.item_id = f.id), 0)) score
      FROM public.fornecedores f WHERE f.fundido_em IS NULL ORDER BY score DESC LIMIT 8) x WHERE x.score >= 0.3), '[]'::jsonb);
  ELSIF p_tipo = 'cliente' THEN
    RETURN COALESCE((SELECT jsonb_agg(x) FROM (SELECT c.id, c.nome, similarity(public.norm_catalogo(c.nome), q) score
      FROM public.clientes c ORDER BY score DESC LIMIT 8) x WHERE x.score >= 0.3), '[]'::jsonb);
  ELSIF p_tipo = 'projeto' THEN
    RETURN COALESCE((SELECT jsonb_agg(x) FROM (SELECT p.id, p.titulo AS nome, c.nome cliente, similarity(public.norm_catalogo(p.titulo), q) score
      FROM public.projetos p LEFT JOIN public.clientes c ON c.id = p.cliente_id ORDER BY score DESC LIMIT 8) x WHERE x.score >= 0.3), '[]'::jsonb);
  END IF;
  RAISE EXCEPTION 'Tipo inválido.';
END $$;

CREATE OR REPLACE FUNCTION public.caixa_criar(p_tipo text, p_dados jsonb, p_confirmado boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_nome text := NULLIF(trim(p_dados->>'nome'),''); v_id uuid; v_pg jsonb := p_dados->'dado_pagamento';
BEGIN
  IF NOT public.fin1_authorized(false) THEN RAISE EXCEPTION 'Sem acesso ao financeiro.' USING ERRCODE='42501'; END IF;
  IF v_nome IS NULL THEN RAISE EXCEPTION 'Informe o nome.'; END IF;
  IF NOT p_confirmado THEN RETURN jsonb_build_object('confirmado', false, 'parecidos', public.caixa_parecidos(p_tipo, v_nome)); END IF;
  IF p_tipo = 'fornecedor' THEN
    INSERT INTO public.fornecedores(nome, cnpj, created_by) VALUES (v_nome, NULLIF(p_dados->>'documento',''), auth.uid()) RETURNING id INTO v_id;
    IF v_pg IS NOT NULL AND jsonb_typeof(v_pg) = 'object' THEN
      INSERT INTO public.dados_pagamento(fornecedor_id, tipo, chave_pix, tipo_chave, banco, agencia, conta, tipo_conta, titular, documento_titular, apelido, principal, confirmado)
      VALUES (v_id, v_pg->>'tipo', v_pg->>'chave_pix', v_pg->>'tipo_chave', v_pg->>'banco', v_pg->>'agencia', v_pg->>'conta', v_pg->>'tipo_conta',
              COALESCE(v_pg->>'titular', v_nome), v_pg->>'documento_titular', v_pg->>'apelido', true, false);
    END IF;
  ELSIF p_tipo = 'cliente' THEN
    INSERT INTO public.clientes(nome, cpf_cnpj, telefone) VALUES (v_nome, NULLIF(p_dados->>'documento',''), NULLIF(p_dados->>'telefone','')) RETURNING id INTO v_id;
  ELSIF p_tipo = 'projeto' THEN
    IF NULLIF(p_dados->>'cliente_id','') IS NULL THEN RAISE EXCEPTION 'Projeto precisa de cliente.'; END IF;
    IF COALESCE(p_dados->>'tipo','') NOT IN ('implantacao','manutencao','projeto') THEN RAISE EXCEPTION 'Tipo de projeto inválido.'; END IF;
    INSERT INTO public.projetos(titulo, tipo, cliente_id) VALUES (v_nome, p_dados->>'tipo', (p_dados->>'cliente_id')::uuid) RETURNING id INTO v_id;
    INSERT INTO public.audit_status_changes(entity_table, entity_id, acao, depois, changed_by, changed_by_nome, metadata)
    VALUES ('projetos', v_id, 'insert', jsonb_build_object('titulo', v_nome, 'tipo', p_dados->>'tipo', 'cliente_id', p_dados->>'cliente_id'), auth.uid(),
            (SELECT nome FROM public.profiles WHERE id = auth.uid()), jsonb_build_object('origem', 'caixa'));
  ELSE RAISE EXCEPTION 'Tipo inválido.';
  END IF;
  IF p_tipo = 'fornecedor' OR p_tipo = 'cliente' THEN
    INSERT INTO public.audit_status_changes(entity_table, entity_id, acao, depois, changed_by, changed_by_nome, metadata)
    VALUES (CASE p_tipo WHEN 'fornecedor' THEN 'fornecedores' ELSE 'clientes' END, v_id, 'insert', jsonb_build_object('nome', v_nome), auth.uid(),
            (SELECT nome FROM public.profiles WHERE id = auth.uid()), jsonb_build_object('origem', 'caixa'));
  END IF;
  RETURN jsonb_build_object('confirmado', true, 'id', v_id);
END $$;

CREATE OR REPLACE FUNCTION public.caixa_pendencias() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.fin1_authorized(true) THEN RETURN NULL; END IF;
  RETURN jsonb_build_object(
    'dados_pagamento', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', d.id, 'favorecido', COALESCE(f.nome, c.nome), 'tipo', d.tipo, 'apelido', d.apelido, 'banco', d.banco, 'desde', d.updated_at) ORDER BY d.updated_at), '[]'::jsonb)
       FROM public.dados_pagamento d LEFT JOIN public.fornecedores f ON f.id = d.fornecedor_id LEFT JOIN public.colaboradores c ON c.id = d.colaborador_id WHERE d.ativo AND NOT d.confirmado),
    'categorias', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nome', nome, 'tipo', tipo, 'grupo', grupo) ORDER BY created_at), '[]'::jsonb) FROM public.financeiro_categorias WHERE status = 'pendente'),
    'colaboradores_sem_area', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nome', nome) ORDER BY nome), '[]'::jsonb) FROM public.colaboradores WHERE ativo AND area_id IS NULL));
END $$;

CREATE OR REPLACE FUNCTION public.caixa_confirmar_dado(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.fin1_authorized(true) THEN RAISE EXCEPTION 'Só admin ou diretor confirmam dados de pagamento.' USING ERRCODE='42501'; END IF;
  UPDATE public.dados_pagamento SET confirmado = true WHERE id = p_id AND ativo;
  IF NOT FOUND THEN RAISE EXCEPTION 'Dado de pagamento não encontrado.'; END IF;
END $$;

DO $do$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['caixa_lista(text,jsonb,jsonb,integer)','caixa_detalhe(uuid)','caixa_catalogos()','caixa_copiar_pagamento(uuid)','caixa_sugestoes(jsonb)',
    'caixa_lote(jsonb,boolean)','caixa_parcelar(jsonb,text,integer,date,boolean)','caixa_parecidos(text,text)','caixa_criar(text,jsonb,boolean)',
    'caixa_pendencias()','caixa_confirmar_dado(uuid)','fin2_centro_ok(jsonb)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM public, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $do$;