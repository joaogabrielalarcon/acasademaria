ALTER TABLE public.financeiro_movimentacoes
  ADD COLUMN IF NOT EXISTS dados_pagamento_id uuid REFERENCES public.dados_pagamento(id),
  ADD COLUMN IF NOT EXISTS destino_pagamento_snapshot jsonb,
  ADD COLUMN IF NOT EXISTS parcela_numero integer CHECK (parcela_numero > 0),
  ADD COLUMN IF NOT EXISTS parcela_total integer CHECK (parcela_total > 0),
  ADD COLUMN IF NOT EXISTS numero_documento text,
  ADD COLUMN IF NOT EXISTS codigo_barras text,
  ADD COLUMN IF NOT EXISTS documento_path text;
ALTER TABLE public.financeiro_movimentacoes ADD CONSTRAINT fin_mov_parcela_ordem CHECK (parcela_numero IS NULL OR parcela_total IS NULL OR parcela_numero <= parcela_total);
ALTER TABLE public.financeiro_movimentacoes ALTER COLUMN categoria DROP DEFAULT;
COMMENT ON COLUMN public.financeiro_movimentacoes.categoria IS 'DEPRECATED: replaced by categoria_id; no new writes';
CREATE INDEX IF NOT EXISTS fin_mov_dados_pagamento_idx ON public.financeiro_movimentacoes (dados_pagamento_id);

CREATE OR REPLACE FUNCTION public.fin2_centro_custo() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_cliente uuid;
BEGIN
  IF NEW.projeto_id IS NOT NULL AND (TG_OP='INSERT' OR NEW.projeto_id IS DISTINCT FROM OLD.projeto_id) THEN
    SELECT cliente_id INTO v_cliente FROM public.projetos WHERE id = NEW.projeto_id;
    IF v_cliente IS NOT NULL THEN NEW.cliente_id := v_cliente; END IF;
  END IF;
  IF NEW.projeto_id IS NULL AND NEW.area_id IS NULL AND NEW.transferencia_id IS NULL
     AND NOT EXISTS (SELECT 1 FROM public.financeiro_categorias c WHERE c.id = NEW.categoria_id AND c.nome = 'Pessoal, fora da empresa') THEN
    NEW.revisar := true;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.fin2_centro_custo() FROM public, anon, authenticated;
CREATE TRIGGER fin2_centro_custo BEFORE INSERT OR UPDATE ON public.financeiro_movimentacoes FOR EACH ROW EXECUTE FUNCTION public.fin2_centro_custo();

ALTER TABLE public.financeiro_categorias
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'aprovada' CHECK (status IN ('aprovada','pendente','mesclada')),
  ADD COLUMN IF NOT EXISTS criada_por uuid DEFAULT auth.uid(),
  ADD COLUMN IF NOT EXISTS mesclada_em_id uuid REFERENCES public.financeiro_categorias(id);
CREATE INDEX IF NOT EXISTS fin_cat_status_idx ON public.financeiro_categorias (status);
CREATE INDEX IF NOT EXISTS fin_cat_mesclada_idx ON public.financeiro_categorias (mesclada_em_id);

CREATE OR REPLACE FUNCTION public.fin2_categoria_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.fin1_authorized(true) THEN
    IF TG_OP = 'INSERT' THEN NEW.status := 'pendente'; NEW.mesclada_em_id := NULL;
    ELSIF NEW.status IS DISTINCT FROM OLD.status OR NEW.mesclada_em_id IS DISTINCT FROM OLD.mesclada_em_id THEN
      RAISE EXCEPTION 'Só admin ou diretor aprovam ou mesclam categorias';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER fin2_categoria_guard BEFORE INSERT OR UPDATE ON public.financeiro_categorias FOR EACH ROW EXECUTE FUNCTION public.fin2_categoria_guard();

CREATE OR REPLACE FUNCTION public.financeiro_categoria_decidir(p_id uuid, p_acao text, p_destino uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_origem public.financeiro_categorias; v_dest public.financeiro_categorias; v_n integer := 0;
BEGIN
  IF NOT public.fin1_authorized(true) THEN RAISE EXCEPTION 'Só admin ou diretor decidem categorias'; END IF;
  SELECT * INTO v_origem FROM public.financeiro_categorias WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Categoria não encontrada'; END IF;
  IF p_acao = 'aprovar' THEN
    UPDATE public.financeiro_categorias SET status = 'aprovada', updated_at = now() WHERE id = p_id;
  ELSIF p_acao = 'mesclar' THEN
    SELECT * INTO v_dest FROM public.financeiro_categorias WHERE id = p_destino;
    IF NOT FOUND OR v_dest.id = p_id OR v_dest.status <> 'aprovada' OR v_dest.tipo <> v_origem.tipo THEN
      RAISE EXCEPTION 'Escolha uma categoria aprovada do mesmo tipo';
    END IF;
    UPDATE public.financeiro_movimentacoes SET categoria_id = p_destino WHERE categoria_id = p_id;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    UPDATE public.financeiro_categorias SET status = 'mesclada', mesclada_em_id = p_destino, ativo = false, updated_at = now() WHERE id = p_id;
  ELSE RAISE EXCEPTION 'Ação inválida';
  END IF;
  RETURN jsonb_build_object('categoria_id', p_id, 'acao', p_acao, 'lancamentos_movidos', v_n);
END $$;
REVOKE EXECUTE ON FUNCTION public.financeiro_categoria_decidir(uuid, text, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.financeiro_categoria_decidir(uuid, text, uuid) TO authenticated;