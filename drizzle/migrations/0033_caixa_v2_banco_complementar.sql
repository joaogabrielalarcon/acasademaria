-- 1. Dados de recebimento das contas da empresa
ALTER TABLE public.financeiro_contas ADD COLUMN IF NOT EXISTS chave_pix text, ADD COLUMN IF NOT EXISTS tipo_chave text, ADD COLUMN IF NOT EXISTS documento_titular text;
ALTER TABLE public.financeiro_contas ADD CONSTRAINT financeiro_contas_tipo_chave_check CHECK (tipo_chave IS NULL OR tipo_chave IN ('cnpj','cpf','email','telefone','aleatoria'));
GRANT SELECT (chave_pix,tipo_chave,documento_titular), UPDATE (chave_pix,tipo_chave,documento_titular) ON public.financeiro_contas TO authenticated;
CREATE OR REPLACE FUNCTION public.fin2_conta_recebimento_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.fin1_authorized(true) AND (
     (TG_OP='INSERT' AND (NEW.chave_pix IS NOT NULL OR NEW.tipo_chave IS NOT NULL OR NEW.documento_titular IS NOT NULL)) OR
     (TG_OP='UPDATE' AND (NEW.chave_pix,NEW.tipo_chave,NEW.documento_titular) IS DISTINCT FROM (OLD.chave_pix,OLD.tipo_chave,OLD.documento_titular))) THEN
    RAISE EXCEPTION 'Só admin ou diretor alteram os dados de recebimento da conta.' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER fin2_conta_recebimento BEFORE INSERT OR UPDATE ON public.financeiro_contas FOR EACH ROW EXECUTE FUNCTION public.fin2_conta_recebimento_guard();

-- 2. Vínculo do restante parcial com a baixa original
ALTER TABLE public.financeiro_movimentacoes ADD COLUMN IF NOT EXISTS baixa_origem_id uuid REFERENCES public.financeiro_movimentacoes(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_fin_mov_baixa_origem ON public.financeiro_movimentacoes(baixa_origem_id) WHERE baixa_origem_id IS NOT NULL;
GRANT SELECT (baixa_origem_id), INSERT (baixa_origem_id), UPDATE (baixa_origem_id) ON public.financeiro_movimentacoes TO authenticated;

-- 3. Desfazer baixa no motor do Caixa
CREATE OR REPLACE FUNCTION public.financeiro_operar(p_acao text, p_dados jsonb DEFAULT '{}'::jsonb, p_ids uuid[] DEFAULT '{}'::uuid[], p_motivo text DEFAULT NULL::text, p_confirmado boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE v public.financeiro_movimentacoes%ROWTYPE; r public.financeiro_movimentacoes%ROWTYPE; result jsonb='[]'::jsonb; current_id uuid; new_id uuid; trans uuid; rec uuid; q integer; i integer; base_due date; base_comp date; paid numeric; payload jsonb; cat uuid; unknown_key text;
BEGIN
 IF NOT public.fin1_authorized(false) THEN RAISE EXCEPTION 'Sem acesso ao financeiro.' USING ERRCODE='42501'; END IF;
 IF NOT p_confirmado THEN RAISE EXCEPTION 'Confirme os dados antes de gravar.'; END IF;
 PERFORM set_config('fin1.motivo',COALESCE(p_motivo,''),true);
 SELECT k INTO unknown_key FROM jsonb_object_keys(p_dados) k WHERE k NOT IN ('id','tipo','descricao','valor','status','data_movimentacao','data_vencimento','data_pagamento','conta_id','categoria_id','projeto_id','cliente_id','colaborador_id','area_id','parcela_id','fornecedor_id','estoque_movimentacao_id','forma_pagamento','documento','comprovante_path','transferencia_id','recorrencia_id','origem','id_externo','revisar','observacoes','conta_destino_id','dados_pagamento_id','parcela_numero','parcela_total','numero_documento','codigo_barras','documento_path','meses','escopo','novo_vencimento_restante') LIMIT 1;
 IF unknown_key IS NOT NULL THEN RAISE EXCEPTION 'Campo financeiro nao permitido: %',unknown_key; END IF;
 IF p_acao='recorrencia' THEN
  q=(p_dados->>'meses')::integer; IF q<1 OR q>120 THEN RAISE EXCEPTION 'Informe de 1 a 120 meses.'; END IF;
  IF COALESCE(p_dados->>'status','previsto')<>'previsto' THEN RAISE EXCEPTION 'Recorrencia inicia como prevista.'; END IF;
  rec=gen_random_uuid(); base_due=(p_dados->>'data_vencimento')::date; base_comp=COALESCE((p_dados->>'data_movimentacao')::date,CURRENT_DATE);
  FOR i IN 0..q-1 LOOP payload=(p_dados-'meses'-'escopo'-'novo_vencimento_restante')||jsonb_build_object('recorrencia_id',rec,'data_vencimento',(base_due+make_interval(months=>i))::date,'data_movimentacao',(base_comp+make_interval(months=>i))::date); result=result||public.financeiro_operar('salvar',payload,'{}',p_motivo,true); END LOOP; RETURN result;
 END IF;
 IF p_acao='transferencia' THEN
  IF p_dados->>'conta_id' IS NULL OR p_dados->>'conta_destino_id' IS NULL OR p_dados->>'conta_id'=p_dados->>'conta_destino_id' THEN RAISE EXCEPTION 'Transferencia exige duas contas diferentes.'; END IF;
  trans=gen_random_uuid(); SELECT id INTO cat FROM public.financeiro_categorias WHERE tipo='saida' AND nome='Transferência entre contas (saída)';
  payload=(p_dados-'conta_destino_id'-'meses'-'escopo'-'novo_vencimento_restante')||jsonb_build_object('tipo','saida','categoria_id',cat,'transferencia_id',trans); result=result||public.financeiro_operar('salvar',payload,'{}',p_motivo,true);
  SELECT id INTO cat FROM public.financeiro_categorias WHERE tipo='entrada' AND nome='Transferência entre contas (entrada)'; payload=payload||jsonb_build_object('tipo','entrada','categoria_id',cat,'conta_id',p_dados->>'conta_destino_id'); result=result||public.financeiro_operar('salvar',payload,'{}',p_motivo,true); RETURN result;
 END IF;
 IF p_acao='desfazer_baixa' THEN
  IF COALESCE(btrim(p_motivo),'')='' THEN RAISE EXCEPTION 'Informe o motivo para desfazer a baixa.'; END IF;
  IF cardinality(p_ids)=0 THEN RAISE EXCEPTION 'Escolha ao menos um lancamento.'; END IF;
  FOREACH current_id IN ARRAY p_ids LOOP
   SELECT m.* INTO v FROM public.financeiro_movimentacoes m WHERE id=current_id FOR UPDATE; IF v.id IS NULL THEN RAISE EXCEPTION 'Lancamento nao encontrado.'; END IF;
   IF v.status<>'realizado' THEN RAISE EXCEPTION 'Só lançamento pago ou recebido pode ter a baixa desfeita.'; END IF;
   IF v.transferencia_id IS NOT NULL THEN
    UPDATE public.financeiro_movimentacoes SET status='previsto',data_vencimento=COALESCE(data_vencimento,data_pagamento),data_pagamento=NULL WHERE transferencia_id=v.transferencia_id AND status='realizado';
   ELSE
    IF EXISTS(SELECT 1 FROM public.financeiro_movimentacoes WHERE baixa_origem_id=v.id AND status='realizado') THEN RAISE EXCEPTION 'O restante desta baixa já foi pago. Desfaça primeiro a baixa do restante.'; END IF;
    SELECT COALESCE(sum(valor),0) INTO paid FROM public.financeiro_movimentacoes WHERE baixa_origem_id=v.id AND status='previsto';
    IF paid>0 THEN
     PERFORM set_config('fin1.motivo','Baixa desfeita: restante juntado ao lançamento original',true);
     UPDATE public.financeiro_movimentacoes SET status='cancelado' WHERE baixa_origem_id=v.id AND status='previsto';
     PERFORM set_config('fin1.motivo',p_motivo,true);
    END IF;
    UPDATE public.financeiro_movimentacoes SET status='previsto',valor=v.valor+paid,data_pagamento=NULL,data_vencimento=COALESCE(data_vencimento,v.data_pagamento) WHERE id=current_id;
    IF v.parcela_id IS NOT NULL AND v.projeto_id IS NOT NULL THEN
     INSERT INTO public.audit_status_changes(entity_table,entity_id,acao,changed_by,changed_by_nome,metadata)
     VALUES('projetos',v.projeto_id,'aviso',auth.uid(),(SELECT nome FROM public.profiles WHERE id=auth.uid()),
       jsonb_build_object('motivo','Baixa da parcela desfeita no Caixa. O status do projeto não mudou; a direção decide.','movimentacao_id',v.id,'parcela_id',v.parcela_id,'motivo_desfazer',p_motivo));
    END IF;
   END IF;
   result=result||jsonb_build_array(jsonb_build_object('id',current_id));
  END LOOP; RETURN result;
 END IF;
 IF p_acao IN ('baixar','cancelar') THEN
  IF cardinality(p_ids)=0 THEN RAISE EXCEPTION 'Escolha ao menos um lancamento.'; END IF;
  FOREACH current_id IN ARRAY p_ids LOOP
   SELECT m.* INTO v FROM public.financeiro_movimentacoes m WHERE id=current_id FOR UPDATE; IF v.id IS NULL THEN RAISE EXCEPTION 'Lancamento nao encontrado.'; END IF;
   IF p_acao='cancelar' THEN UPDATE public.financeiro_movimentacoes SET status='cancelado' WHERE id=current_id;
   ELSE
    IF v.status<>'previsto' THEN RAISE EXCEPTION 'Somente previsto pode receber baixa.'; END IF;
    IF v.transferencia_id IS NOT NULL THEN RAISE EXCEPTION 'Baixe a transferencia pelo par, no comando transferencia.'; END IF;
    paid=COALESCE((p_dados->>'valor')::numeric,v.valor); IF paid<=0 THEN RAISE EXCEPTION 'Valor pago deve ser positivo.'; END IF;
    IF paid<v.valor THEN
     INSERT INTO public.financeiro_movimentacoes(baixa_origem_id,tipo,categoria,descricao,valor,status,data_movimentacao,data_vencimento,conta_id,categoria_id,projeto_id,cliente_id,colaborador_id,area_id,parcela_id,fornecedor_id,forma_pagamento,recorrencia_id,origem,revisar,observacoes,dados_pagamento_id,parcela_numero,parcela_total,numero_documento,codigo_barras,documento_path) VALUES(v.id,v.tipo,v.categoria,v.descricao,v.valor-paid,'previsto',v.data_movimentacao,COALESCE(NULLIF(p_dados->>'novo_vencimento_restante','')::date,v.data_vencimento),v.conta_id,v.categoria_id,v.projeto_id,v.cliente_id,v.colaborador_id,v.area_id,v.parcela_id,v.fornecedor_id,v.forma_pagamento,v.recorrencia_id,v.origem,v.revisar,v.observacoes,v.dados_pagamento_id,v.parcela_numero,v.parcela_total,v.numero_documento,v.codigo_barras,v.documento_path);
    END IF;
    UPDATE public.financeiro_movimentacoes SET status='realizado',valor=paid,data_pagamento=(p_dados->>'data_pagamento')::date,conta_id=(p_dados->>'conta_id')::uuid,comprovante_path=COALESCE(p_dados->>'comprovante_path',comprovante_path),dados_pagamento_id=COALESCE(NULLIF(p_dados->>'dados_pagamento_id','')::uuid,dados_pagamento_id),numero_documento=COALESCE(NULLIF(p_dados->>'numero_documento',''),numero_documento),forma_pagamento=COALESCE(NULLIF(p_dados->>'forma_pagamento',''),forma_pagamento) WHERE id=current_id;
   END IF;
   result=result||jsonb_build_array(jsonb_build_object('id',current_id));
  END LOOP; RETURN result;
 END IF;
 IF p_acao<>'salvar' THEN RAISE EXCEPTION 'Operacao financeira desconhecida.'; END IF;
 current_id=NULLIF(p_dados->>'id','')::uuid;
 IF current_id IS NOT NULL THEN SELECT m.* INTO v FROM public.financeiro_movimentacoes m WHERE id=current_id FOR UPDATE; IF v.id IS NULL THEN RAISE EXCEPTION 'Lancamento nao encontrado.'; END IF; IF v.transferencia_id IS NOT NULL THEN RAISE EXCEPTION 'Transferencia deve ser editada como par.'; END IF; END IF;
 IF p_dados->>'origem'='importacao' AND NULLIF(p_dados->>'id_externo','') IS NOT NULL THEN
  PERFORM pg_advisory_xact_lock(hashtextextended('importacao:'||(p_dados->>'id_externo'),0)); SELECT m.* INTO v FROM public.financeiro_movimentacoes m WHERE origem='importacao' AND id_externo=p_dados->>'id_externo' FOR UPDATE; current_id=v.id;
 END IF;
 IF v.id IS NULL THEN v.id=gen_random_uuid(); v.tipo='saida'; v.status='previsto';  v.data_movimentacao=CURRENT_DATE; v.origem='manual'; v.revisar=false; END IF;
 SELECT x.* INTO r FROM jsonb_populate_record(v,p_dados-'id'-'meses'-'escopo'-'conta_destino_id'-'novo_vencimento_restante') x;
 IF current_id IS NULL THEN
  INSERT INTO public.financeiro_movimentacoes(id,tipo,categoria,descricao,valor,status,data_movimentacao,data_vencimento,data_pagamento,conta_id,categoria_id,projeto_id,cliente_id,colaborador_id,area_id,parcela_id,fornecedor_id,estoque_movimentacao_id,forma_pagamento,documento,comprovante_path,transferencia_id,recorrencia_id,origem,id_externo,revisar,observacoes,dados_pagamento_id,parcela_numero,parcela_total,numero_documento,codigo_barras,documento_path) VALUES(v.id,r.tipo,r.categoria,r.descricao,r.valor,r.status,r.data_movimentacao,r.data_vencimento,r.data_pagamento,r.conta_id,r.categoria_id,r.projeto_id,r.cliente_id,r.colaborador_id,r.area_id,r.parcela_id,r.fornecedor_id,r.estoque_movimentacao_id,r.forma_pagamento,r.documento,r.comprovante_path,r.transferencia_id,r.recorrencia_id,r.origem,r.id_externo,r.revisar,r.observacoes,r.dados_pagamento_id,r.parcela_numero,r.parcela_total,r.numero_documento,r.codigo_barras,r.documento_path) RETURNING id INTO new_id;
 ELSE
  UPDATE public.financeiro_movimentacoes SET tipo=r.tipo,descricao=r.descricao,valor=r.valor,status=r.status,data_movimentacao=r.data_movimentacao,data_vencimento=r.data_vencimento,data_pagamento=r.data_pagamento,conta_id=r.conta_id,categoria_id=r.categoria_id,projeto_id=r.projeto_id,cliente_id=r.cliente_id,colaborador_id=r.colaborador_id,area_id=r.area_id,parcela_id=r.parcela_id,fornecedor_id=r.fornecedor_id,forma_pagamento=r.forma_pagamento,documento=r.documento,comprovante_path=r.comprovante_path,recorrencia_id=r.recorrencia_id,origem=r.origem,id_externo=r.id_externo,revisar=r.revisar,observacoes=r.observacoes,dados_pagamento_id=r.dados_pagamento_id,parcela_numero=r.parcela_numero,parcela_total=r.parcela_total,numero_documento=r.numero_documento,codigo_barras=r.codigo_barras,documento_path=r.documento_path WHERE id=current_id RETURNING id INTO new_id;
  IF p_dados->>'escopo'='proximas' AND v.recorrencia_id IS NOT NULL THEN UPDATE public.financeiro_movimentacoes SET descricao=r.descricao,valor=r.valor,categoria_id=r.categoria_id,conta_id=r.conta_id,observacoes=r.observacoes,projeto_id=r.projeto_id,area_id=r.area_id,forma_pagamento=r.forma_pagamento WHERE recorrencia_id=v.recorrencia_id AND status='previsto' AND data_vencimento>v.data_vencimento; END IF;
 END IF;
 IF new_id IS NULL THEN RAISE EXCEPTION 'Nao foi possivel salvar o lancamento.'; END IF;
 RETURN jsonb_build_array(jsonb_build_object('id',new_id));
END $function$;

-- 4. Extrato pode mostrar cancelados, nunca somados
CREATE OR REPLACE FUNCTION public.caixa_lista(p_aba text, p_filtros jsonb DEFAULT '{}'::jsonb, p_cursor jsonb DEFAULT NULL::jsonb, p_limite integer DEFAULT 50)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    CASE WHEN p_aba = 'extrato' AND m.status = 'cancelado' THEN 'cancelados' WHEN p_aba = 'extrato' THEN 'realizados'
         WHEN m.data_vencimento < v_hoje THEN 'vencidos' WHEN m.data_vencimento = v_hoje THEN 'hoje'
         WHEN m.data_vencimento <= v_hoje + 7 THEN 'proximos_7' ELSE 'depois' END,
    CASE WHEN m.status = 'cancelado' THEN NULL WHEN m.tipo = 'saida' THEN -m.valor ELSE m.valor END
  FROM public.financeiro_movimentacoes m
  LEFT JOIN public.fornecedores f ON f.id = m.fornecedor_id
  LEFT JOIN public.colaboradores co ON co.id = m.colaborador_id
  LEFT JOIN public.clientes cl ON cl.id = m.cliente_id
  LEFT JOIN public.projetos pr ON pr.id = m.projeto_id
  LEFT JOIN public.areas a ON a.id = m.area_id
  WHERE (CASE p_aba WHEN 'pagar' THEN m.tipo = 'saida' AND m.status = 'previsto'
                    WHEN 'receber' THEN m.tipo = 'entrada' AND m.status = 'previsto'
                    ELSE (m.status = 'realizado' OR (COALESCE((p_filtros->>'incluir_cancelados')::boolean, false) AND m.status = 'cancelado')) END)
    AND (NULLIF(p_filtros->>'conta_id','') IS NULL OR m.conta_id = (p_filtros->>'conta_id')::uuid)
    AND (NULLIF(p_filtros->>'categoria_id','') IS NULL OR m.categoria_id = (p_filtros->>'categoria_id')::uuid)
    AND (NULLIF(p_filtros->>'area_id','') IS NULL OR m.area_id = (p_filtros->>'area_id')::uuid)
    AND (NULLIF(p_filtros->>'projeto_id','') IS NULL OR m.projeto_id = (p_filtros->>'projeto_id')::uuid)
    AND (NOT COALESCE((p_filtros->>'revisar')::boolean, false) OR m.revisar)
    AND (v_mes IS NULL OR date_trunc('month', CASE WHEN p_aba = 'extrato' THEN COALESCE(m.data_pagamento, m.data_vencimento) ELSE m.data_vencimento END) = date_trunc('month', v_mes))
    AND (v_busca IS NULL OR m.descricao ILIKE '%'||v_busca||'%' OR f.nome ILIKE '%'||v_busca||'%' OR co.nome ILIKE '%'||v_busca||'%'
         OR cl.nome ILIKE '%'||v_busca||'%' OR pr.titulo ILIKE '%'||v_busca||'%' OR a.nome ILIKE '%'||v_busca||'%');

  SELECT COALESCE(jsonb_agg(jsonb_build_object('grupo', g.grupo, 'contagem', g.n, 'soma', CASE WHEN v_totais AND g.grupo <> 'cancelados' THEN g.s END) ORDER BY g.ord), '[]'::jsonb)
  INTO v_grupos FROM (
    SELECT grupo, count(*) n, sum(valor) s, array_position(ARRAY['vencidos','hoje','proximos_7','depois','realizados','cancelados'], grupo) ord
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
END $function$;

-- 5. Resumo do Caixa numa chamada; totais só admin e diretor
CREATE OR REPLACE FUNCTION public.caixa_resumo(p_mes date DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_tot boolean := public.fin1_authorized(true);
  v_ini date; v_fim date; v_out jsonb; v_saldos jsonb; v_prev jsonb;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN NULL; END IF;
  v_ini := date_trunc('month', COALESCE(p_mes, v_hoje))::date;
  v_fim := (v_ini + interval '1 month' - interval '1 day')::date;

  WITH ab AS (
    SELECT m.*, CASE WHEN m.data_vencimento < v_hoje THEN 'vencidos' WHEN m.data_vencimento = v_hoje THEN 'hoje'
                     WHEN m.data_vencimento <= v_hoje + 7 THEN 'proximos_7' ELSE 'depois' END grupo
    FROM public.financeiro_movimentacoes m WHERE m.status = 'previsto'
  ), fila AS (
    SELECT t.tipo, t.fila FROM (VALUES ('saida','pagar'),('entrada','receber')) t(tipo, fila)
  )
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
    v_out := v_out || jsonb_build_object(
      'saldo_por_empresa', (SELECT COALESCE(jsonb_agg(jsonb_build_object('empresa', e, 'saldo', s) ORDER BY o), '[]'::jsonb) FROM (
          SELECT c.empresa e, sum((x->>'saldo_realizado')::numeric) s, min(c.ordem) o
          FROM jsonb_array_elements(v_saldos) x JOIN public.financeiro_contas c ON c.id = (x->>'id')::uuid GROUP BY c.empresa) z),
      'previsto_fim_mes', (SELECT sum((x->>'saldo_previsto')::numeric) FROM jsonb_array_elements(v_prev) x),
      'entradas_mes', (SELECT COALESCE(sum(valor),0) FROM public.financeiro_movimentacoes WHERE status = 'realizado' AND tipo = 'entrada' AND transferencia_id IS NULL AND data_pagamento BETWEEN v_ini AND v_fim),
      'saidas_mes', (SELECT COALESCE(sum(valor),0) FROM public.financeiro_movimentacoes WHERE status = 'realizado' AND tipo = 'saida' AND transferencia_id IS NULL AND data_pagamento BETWEEN v_ini AND v_fim),
      'resultado_competencia', (SELECT COALESCE(sum(CASE WHEN tipo = 'entrada' THEN valor ELSE -valor END),0) FROM public.financeiro_movimentacoes
                                WHERE status <> 'cancelado' AND transferencia_id IS NULL AND data_movimentacao BETWEEN v_ini AND v_fim));
  ELSE
    v_out := v_out || jsonb_build_object('saldo_por_empresa', NULL, 'previsto_fim_mes', NULL, 'entradas_mes', NULL, 'saidas_mes', NULL, 'resultado_competencia', NULL);
  END IF;
  RETURN v_out;
END $$;

-- 6. Recusar dado de pagamento (definitivo; novo dado exige cadastro novo)
ALTER TABLE public.dados_pagamento ADD COLUMN IF NOT EXISTS recusado_por uuid, ADD COLUMN IF NOT EXISTS recusado_em timestamptz, ADD COLUMN IF NOT EXISTS motivo_recusa text;
GRANT SELECT (recusado_por, recusado_em, motivo_recusa) ON public.dados_pagamento TO authenticated;
CREATE OR REPLACE FUNCTION public.dados_pagamento_guard()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $function$
DECLARE v_pode_confirmar boolean := public.fin1_authorized(true);
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.recusado_em IS NOT NULL THEN
    RAISE EXCEPTION 'Dado recusado não pode ser reativado nem alterado. Cadastre um novo.';
  END IF;
  IF TG_OP = 'INSERT' THEN NEW.recusado_por := NULL; NEW.recusado_em := NULL; NEW.motivo_recusa := NULL;
  ELSIF NEW.recusado_em IS NOT NULL AND COALESCE(current_setting('fin2.recusa', true), '') <> '1' THEN
    RAISE EXCEPTION 'Recuse o dado pela ação Recusar.';
  END IF;
  NEW.updated_at := now(); NEW.atualizado_por := auth.uid();
  IF TG_OP = 'INSERT' THEN
    IF NEW.confirmado AND NOT v_pode_confirmar THEN NEW.confirmado := false; END IF;
  ELSE
    IF (NEW.banco, NEW.agencia, NEW.conta, NEW.chave_pix, NEW.tipo, NEW.tipo_chave) IS DISTINCT FROM (OLD.banco, OLD.agencia, OLD.conta, OLD.chave_pix, OLD.tipo, OLD.tipo_chave) THEN
      NEW.confirmado := false;
    ELSIF NEW.confirmado AND NOT OLD.confirmado AND NOT v_pode_confirmar THEN
      RAISE EXCEPTION 'Só admin ou diretor confirmam dados de pagamento';
    END IF;
  END IF;
  IF NEW.confirmado THEN
    IF TG_OP = 'INSERT' OR NOT OLD.confirmado THEN NEW.confirmado_por := auth.uid(); NEW.confirmado_em := now(); END IF;
  ELSE NEW.confirmado_por := NULL; NEW.confirmado_em := NULL; END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.caixa_recusar_dado(p_id uuid, p_motivo text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.fin1_authorized(true) THEN RAISE EXCEPTION 'Só admin ou diretor recusam dados de pagamento.' USING ERRCODE='42501'; END IF;
  IF COALESCE(btrim(p_motivo),'') = '' THEN RAISE EXCEPTION 'Informe o motivo da recusa.'; END IF;
  PERFORM set_config('fin1.motivo', p_motivo, true);
  PERFORM set_config('fin2.recusa', '1', true);
  UPDATE public.dados_pagamento SET ativo = false, principal = false, recusado_por = auth.uid(), recusado_em = now(), motivo_recusa = p_motivo
  WHERE id = p_id AND ativo AND NOT confirmado AND recusado_em IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Só dado ativo e ainda não confirmado pode ser recusado.'; END IF;
  PERFORM set_config('fin2.recusa', '', true);
END $$;

-- 7. Base da folha: lançamentos de Salários do mês anterior ao escolhido, por colaborador ativo
CREATE OR REPLACE FUNCTION public.caixa_base_folha(p_mes date)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_ini date; v_fim date;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RETURN NULL; END IF;
  v_ini := (date_trunc('month', COALESCE(p_mes, CURRENT_DATE)) - interval '1 month')::date;
  v_fim := (v_ini + interval '1 month' - interval '1 day')::date;
  RETURN (SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'colaborador_id', c.id, 'nome', c.nome, 'area_id', c.area_id, 'area', a.nome,
      'pagar_pela_conta_id', c.pagar_pela_conta_id, 'conta', fc.nome,
      'lancamentos', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', m.id, 'valor', m.valor, 'dia', extract(day FROM m.data_pagamento)::int, 'descricao', m.descricao) ORDER BY m.data_pagamento, m.id), '[]'::jsonb)
                       FROM public.financeiro_movimentacoes m JOIN public.financeiro_categorias cat ON cat.id = m.categoria_id
                       WHERE m.colaborador_id = c.id AND m.status = 'realizado' AND cat.nome = 'Salários' AND cat.tipo = 'saida'
                         AND m.data_pagamento BETWEEN v_ini AND v_fim)
    ) ORDER BY c.nome), '[]'::jsonb)
    FROM public.colaboradores c LEFT JOIN public.areas a ON a.id = c.area_id LEFT JOIN public.financeiro_contas fc ON fc.id = c.pagar_pela_conta_id
    WHERE c.ativo);
END $$;

REVOKE EXECUTE ON FUNCTION public.caixa_resumo(date), public.caixa_recusar_dado(uuid, text), public.caixa_base_folha(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.caixa_resumo(date), public.caixa_recusar_dado(uuid, text), public.caixa_base_folha(date) TO authenticated;

-- 8. Rotina diária de clientes inativos roda pelo agendador, sem usuário, e fica fechada para chamadas de fora
CREATE OR REPLACE FUNCTION public.check_inactive_clients()
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR (auth.uid() IS NULL AND session_user IN ('postgres','supabase_admin'))) THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;
  UPDATE clientes c SET status = 'inativo', updated_at = now()
  WHERE c.status = 'ativo'
    AND c.updated_at < (now() - INTERVAL '60 days')
    AND NOT EXISTS (SELECT 1 FROM registros r WHERE r.cliente_id = c.id AND (r.created_at >= (now() - INTERVAL '60 days') OR r.data_servico >= (CURRENT_DATE - 60)))
    AND NOT EXISTS (SELECT 1 FROM diarias d WHERE d.cliente_id = c.id AND (d.created_at >= (now() - INTERVAL '60 days') OR d.data_visita >= (CURRENT_DATE - 60)))
    AND NOT EXISTS (SELECT 1 FROM propostas p WHERE p.cliente_id = c.id AND p.created_at >= (now() - INTERVAL '60 days'));
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.check_inactive_clients() FROM PUBLIC, anon, authenticated;