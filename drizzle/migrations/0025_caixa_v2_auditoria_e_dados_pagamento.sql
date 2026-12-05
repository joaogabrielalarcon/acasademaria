ALTER TABLE public.audit_status_changes
  ADD COLUMN IF NOT EXISTS acao text,
  ADD COLUMN IF NOT EXISTS antes jsonb,
  ADD COLUMN IF NOT EXISTS depois jsonb;
CREATE INDEX IF NOT EXISTS audit_status_changes_entidade_idx ON public.audit_status_changes (entity_table, entity_id, changed_at DESC);

CREATE OR REPLACE FUNCTION public.audit_row_changes() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_old jsonb := CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN to_jsonb(OLD) END;
  v_new jsonb := CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN to_jsonb(NEW) END;
  v_antes jsonb := '{}'::jsonb; v_depois jsonb := '{}'::jsonb; k text;
  v_ignorar text[] := ARRAY['updated_at','atualizado_por','updated_by'];
  v_ocultar text[] := ARRAY['chave_pix','agencia','conta','documento_titular'];
BEGIN
  IF TG_OP = 'UPDATE' THEN
    FOR k IN SELECT jsonb_object_keys(v_new) LOOP
      IF k <> ALL(v_ignorar) AND (v_old->k) IS DISTINCT FROM (v_new->k) THEN
        v_antes := v_antes || jsonb_build_object(k, CASE WHEN k = ANY(v_ocultar) AND TG_TABLE_NAME='dados_pagamento' THEN to_jsonb('alterado'::text) ELSE v_old->k END);
        v_depois := v_depois || jsonb_build_object(k, CASE WHEN k = ANY(v_ocultar) AND TG_TABLE_NAME='dados_pagamento' THEN to_jsonb('alterado'::text) ELSE v_new->k END);
      END IF;
    END LOOP;
    IF v_depois = '{}'::jsonb THEN RETURN NEW; END IF;
  ELSIF TG_OP = 'INSERT' THEN
    v_depois := CASE WHEN TG_TABLE_NAME='dados_pagamento' THEN v_new - v_ocultar ELSE v_new END;
  ELSE
    v_antes := CASE WHEN TG_TABLE_NAME='dados_pagamento' THEN v_old - v_ocultar ELSE v_old END;
  END IF;
  INSERT INTO public.audit_status_changes(entity_table, entity_id, acao, antes, depois, changed_by, changed_by_nome, metadata)
  VALUES (TG_TABLE_NAME, COALESCE((v_new->>'id')::uuid, (v_old->>'id')::uuid), lower(TG_OP),
          NULLIF(v_antes,'{}'::jsonb), NULLIF(v_depois,'{}'::jsonb), auth.uid(),
          (SELECT nome FROM public.profiles WHERE id = auth.uid()),
          jsonb_build_object('motivo', NULLIF(current_setting('fin1.motivo', true), '')));
  RETURN COALESCE(NEW, OLD);
END $$;
REVOKE EXECUTE ON FUNCTION public.audit_row_changes() FROM public, anon, authenticated;

CREATE TRIGGER audit_rows_financeiro_movimentacoes AFTER INSERT OR UPDATE OR DELETE ON public.financeiro_movimentacoes FOR EACH ROW EXECUTE FUNCTION public.audit_row_changes();
CREATE TRIGGER audit_rows_financeiro_contas AFTER INSERT OR UPDATE OR DELETE ON public.financeiro_contas FOR EACH ROW EXECUTE FUNCTION public.audit_row_changes();
CREATE TRIGGER audit_rows_financeiro_categorias AFTER INSERT OR UPDATE OR DELETE ON public.financeiro_categorias FOR EACH ROW EXECUTE FUNCTION public.audit_row_changes();

CREATE POLICY "Administrativo le historico do Caixa" ON public.audit_status_changes FOR SELECT TO authenticated
USING ((SELECT public.has_any_role(auth.uid(), ARRAY['diretor','administrativo']::public.user_role[]))
       AND entity_table IN ('financeiro_movimentacoes','financeiro_contas','financeiro_categorias','dados_pagamento'));
CREATE POLICY "Diretor le todo historico" ON public.audit_status_changes FOR SELECT TO authenticated
USING ((SELECT public.has_role(auth.uid(), 'diretor')));

CREATE TABLE public.dados_pagamento (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fornecedor_id uuid REFERENCES public.fornecedores(id),
  colaborador_id uuid REFERENCES public.colaboradores(id),
  tipo text NOT NULL CHECK (tipo IN ('pix','conta')),
  chave_pix text,
  tipo_chave text CHECK (tipo_chave IN ('cnpj','cpf','email','telefone','aleatoria')),
  banco text, agencia text, conta text, tipo_conta text,
  titular text, documento_titular text, apelido text,
  principal boolean NOT NULL DEFAULT false,
  confirmado boolean NOT NULL DEFAULT false,
  confirmado_por uuid, confirmado_em timestamptz,
  ativo boolean NOT NULL DEFAULT true,
  criado_por uuid DEFAULT auth.uid(), atualizado_por uuid,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT dados_pagamento_um_favorecido CHECK ((fornecedor_id IS NULL) <> (colaborador_id IS NULL)),
  CONSTRAINT dados_pagamento_pix_tem_chave CHECK (tipo <> 'pix' OR chave_pix IS NOT NULL)
);
GRANT SELECT, INSERT, UPDATE ON public.dados_pagamento TO authenticated;
GRANT ALL ON public.dados_pagamento TO service_role;
ALTER TABLE public.dados_pagamento ENABLE ROW LEVEL SECURITY;
CREATE INDEX dados_pagamento_fornecedor_idx ON public.dados_pagamento (fornecedor_id);
CREATE INDEX dados_pagamento_colaborador_idx ON public.dados_pagamento (colaborador_id);
CREATE UNIQUE INDEX dados_pagamento_principal_fornecedor ON public.dados_pagamento (fornecedor_id) WHERE principal AND ativo AND fornecedor_id IS NOT NULL;
CREATE UNIQUE INDEX dados_pagamento_principal_colaborador ON public.dados_pagamento (colaborador_id) WHERE principal AND ativo AND colaborador_id IS NOT NULL;

CREATE POLICY "Caixa le dados de pagamento" ON public.dados_pagamento FOR SELECT TO authenticated USING ((SELECT public.fin1_authorized(false)));
CREATE POLICY "Caixa cadastra dados de pagamento" ON public.dados_pagamento FOR INSERT TO authenticated WITH CHECK ((SELECT public.fin1_authorized(false)));
CREATE POLICY "Caixa altera dados de pagamento" ON public.dados_pagamento FOR UPDATE TO authenticated USING ((SELECT public.fin1_authorized(false))) WITH CHECK ((SELECT public.fin1_authorized(false)));

CREATE OR REPLACE FUNCTION public.dados_pagamento_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_pode_confirmar boolean := public.fin1_authorized(true);
BEGIN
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
END $$;
CREATE TRIGGER dados_pagamento_guard BEFORE INSERT OR UPDATE ON public.dados_pagamento FOR EACH ROW EXECUTE FUNCTION public.dados_pagamento_guard();
CREATE TRIGGER audit_rows_dados_pagamento AFTER INSERT OR UPDATE OR DELETE ON public.dados_pagamento FOR EACH ROW EXECUTE FUNCTION public.audit_row_changes();