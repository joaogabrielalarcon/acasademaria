-- Shared predicates
CREATE OR REPLACE FUNCTION public.pode_ver_preco_catalogo(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_any_role(_user_id, ARRAY['admin','diretor','administrativo','arquitetura']::public.user_role[]);
$$;
CREATE OR REPLACE FUNCTION public.pode_ver_contato_fornecedor(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_any_role(_user_id, ARRAY['admin','diretor','administrativo','arquitetura','gestao_campo']::public.user_role[]);
$$;
CREATE OR REPLACE FUNCTION public.can_access_projeto_arquivos(_user_id uuid, _projeto_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _user_id IS NOT NULL AND _projeto_id IS NOT NULL AND (
    public.has_any_role(_user_id, ARRAY['admin','diretor','administrativo','gestao_campo','arquitetura']::public.user_role[])
    OR (public.has_role(_user_id, 'responsavel_obra') AND public.is_allocated_to_project(_user_id, _projeto_id))
    OR (public.has_role(_user_id, 'operador_campo')
        AND EXISTS (SELECT 1 FROM public.projetos p WHERE p.id = _projeto_id AND p.tipo = 'manutencao')
        AND public.is_allocated_to_project(_user_id, _projeto_id))
  );
$$;
CREATE OR REPLACE FUNCTION public.projeto_id_from_path(_name text)
RETURNS uuid LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN split_part(_name,'/',1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
              THEN split_part(_name,'/',1)::uuid END;
$$;
REVOKE EXECUTE ON FUNCTION public.pode_ver_preco_catalogo(uuid), public.pode_ver_contato_fornecedor(uuid), public.can_access_projeto_arquivos(uuid, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.pode_ver_preco_catalogo(uuid), public.pode_ver_contato_fornecedor(uuid), public.can_access_projeto_arquivos(uuid, uuid), public.projeto_id_from_path(text) TO authenticated, service_role;

-- Catalog prices: column-level read cut, values through an authorized function
REVOKE SELECT ON public.insumos, public.plantas FROM anon, authenticated;
GRANT SELECT (id, nome, categoria, unidade, ativo, created_at, fornecedor_id, ultima_compra, observacoes, created_by, updated_by, updated_at, descricao_produto, volume_apresentacao, tipo_produto, fundido_em, is_base, base_ordem) ON public.insumos TO authenticated;
GRANT SELECT (id, nome_popular, nome_cientifico, categoria_id, fornecedor_id, dap_cm, unidade, nota_qualidade, ultima_compra, midia, observacoes, ativo, created_at, updated_at, created_by, updated_by, altura_m, altura_min_m, altura_max_m, embalagem, alerta_validacao, porte, fundido_em) ON public.plantas TO authenticated;

CREATE OR REPLACE FUNCTION public.catalogo_precos(p_tipo text, p_ids uuid[])
RETURNS TABLE(id uuid, preco_unitario numeric)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT public.pode_ver_preco_catalogo(auth.uid()) THEN RETURN; END IF;
  IF p_tipo = 'insumo' THEN
    RETURN QUERY SELECT i.id, i.preco_unitario::numeric FROM public.insumos i WHERE i.id = ANY(p_ids);
  ELSIF p_tipo = 'planta' THEN
    RETURN QUERY SELECT p.id, p.preco_unitario::numeric FROM public.plantas p WHERE p.id = ANY(p_ids);
  END IF;
END; $$;
REVOKE EXECUTE ON FUNCTION public.catalogo_precos(text, uuid[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.catalogo_precos(text, uuid[]) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.buscar_plantas(p_query text, p_limit integer DEFAULT 30)
 RETURNS TABLE(id uuid, nome_popular text, nome_cientifico text, unidade text, porte text, altura_m numeric, dap_cm numeric, categoria_id uuid, preco_unitario numeric)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  WITH q AS (SELECT public.unaccent_safe(lower(trim(coalesce(p_query,'')))) AS t),
       a AS (SELECT public.pode_ver_preco_catalogo(auth.uid()) AS ok)
  SELECT p.id, p.nome_popular, p.nome_cientifico, p.unidade::text, p.porte::text, p.altura_m::numeric, p.dap_cm::numeric, p.categoria_id,
         CASE WHEN a.ok THEN p.preco_unitario::numeric END
  FROM public.plantas p, q, a
  WHERE auth.uid() IS NOT NULL AND p.ativo = true AND q.t <> ''
    AND (p.nome_popular ILIKE '%'||trim(p_query)||'%' OR p.nome_cientifico ILIKE '%'||trim(p_query)||'%'
         OR public.unaccent_safe(lower(p.nome_popular)) LIKE '%'||q.t||'%'
         OR public.unaccent_safe(lower(coalesce(p.nome_cientifico,''))) LIKE '%'||q.t||'%')
  ORDER BY greatest(similarity(lower(p.nome_popular), q.t), similarity(lower(coalesce(p.nome_cientifico,'')), q.t)) DESC, p.nome_popular
  LIMIT least(greatest(coalesce(p_limit,30),1),30);
$function$;
REVOKE EXECUTE ON FUNCTION public.buscar_plantas(text, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.buscar_plantas(text, integer) TO authenticated, service_role;

-- Supplier contacts
REVOKE SELECT ON public.fornecedores FROM anon, authenticated;
GRANT SELECT (id, nome, cidade, estado, observacoes, status, created_at, updated_at, created_by, updated_by, mercado, categoria_fornecedor, nome_alternativo, fundido_em) ON public.fornecedores TO authenticated;

CREATE OR REPLACE FUNCTION public.fornecedor_contatos(p_ids uuid[])
RETURNS TABLE(id uuid, cnpj text, telefone text, whatsapp text, email text, endereco text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT public.pode_ver_contato_fornecedor(auth.uid()) THEN RETURN; END IF;
  RETURN QUERY SELECT f.id, f.cnpj::text, f.telefone::text, f.whatsapp::text, f.email::text, f.endereco::text
    FROM public.fornecedores f WHERE f.id = ANY(p_ids);
END; $$;
REVOKE EXECUTE ON FUNCTION public.fornecedor_contatos(uuid[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.fornecedor_contatos(uuid[]) TO authenticated, service_role;

REVOKE ALL ON public.fornecedor_atendentes FROM anon;
DROP POLICY IF EXISTS "Authenticated can read atendentes" ON public.fornecedor_atendentes;
CREATE POLICY "Contact roles can read atendentes" ON public.fornecedor_atendentes
  FOR SELECT TO authenticated USING ((SELECT public.pode_ver_contato_fornecedor(auth.uid())));

-- Caixa: gestor out (operations admin/administrativo/diretor; totals stay admin/diretor)
CREATE OR REPLACE FUNCTION public.fin1_authorized(p_totals boolean DEFAULT false)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$ SELECT auth.uid() IS NOT NULL AND public.has_any_role(auth.uid(),CASE WHEN p_totals THEN ARRAY['admin','diretor']::public.user_role[] ELSE ARRAY['admin','administrativo','diretor']::public.user_role[] END) AND EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND ativo IS TRUE) AND NOT EXISTS(SELECT 1 FROM public.user_access_security WHERE user_id=auth.uid() AND must_change_password IS TRUE) $function$;

DROP POLICY IF EXISTS financeiro_categorias_select ON public.financeiro_categorias;
DROP POLICY IF EXISTS financeiro_categorias_insert ON public.financeiro_categorias;
DROP POLICY IF EXISTS financeiro_categorias_update ON public.financeiro_categorias;
CREATE POLICY financeiro_categorias_select ON public.financeiro_categorias FOR SELECT TO authenticated USING ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
CREATE POLICY financeiro_categorias_insert ON public.financeiro_categorias FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
CREATE POLICY financeiro_categorias_update ON public.financeiro_categorias FOR UPDATE TO authenticated USING ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[]))) WITH CHECK ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
DROP POLICY IF EXISTS financeiro_contas_select ON public.financeiro_contas;
DROP POLICY IF EXISTS financeiro_contas_insert ON public.financeiro_contas;
DROP POLICY IF EXISTS financeiro_contas_update ON public.financeiro_contas;
CREATE POLICY financeiro_contas_select ON public.financeiro_contas FOR SELECT TO authenticated USING ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
CREATE POLICY financeiro_contas_insert ON public.financeiro_contas FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
CREATE POLICY financeiro_contas_update ON public.financeiro_contas FOR UPDATE TO authenticated USING ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[]))) WITH CHECK ((SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));

DROP POLICY IF EXISTS fin1_receipts_boundary ON storage.objects;
DROP POLICY IF EXISTS fin1_receipts_read ON storage.objects;
DROP POLICY IF EXISTS fin1_receipts_upload ON storage.objects;
DROP POLICY IF EXISTS fin1_receipts_update ON storage.objects;
CREATE POLICY fin1_receipts_boundary ON storage.objects AS RESTRICTIVE FOR ALL TO authenticated
  USING (bucket_id <> 'financeiro-comprovantes' OR (SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])))
  WITH CHECK (bucket_id <> 'financeiro-comprovantes' OR (SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
CREATE POLICY fin1_receipts_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'financeiro-comprovantes' AND (SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
CREATE POLICY fin1_receipts_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'financeiro-comprovantes' AND (SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));
CREATE POLICY fin1_receipts_update ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'financeiro-comprovantes' AND (SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[]))) WITH CHECK (bucket_id = 'financeiro-comprovantes' AND (SELECT public.has_any_role(auth.uid(), ARRAY['admin','administrativo','diretor']::public.user_role[])));

-- Internal Caixa trigger functions: no direct calls
REVOKE EXECUTE ON FUNCTION public.fin1_audit_movement(), public.fin1_plan_parcela(), public.fin1_sync_parcela(), public.fin1_transfer_pair() FROM public, anon, authenticated;

-- Project files
DROP POLICY IF EXISTS "Authenticated users can read project files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload project files" ON storage.objects;
CREATE POLICY "Project members can read project files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'projeto-arquivos' AND public.can_access_projeto_arquivos(auth.uid(), public.projeto_id_from_path(name)));
CREATE POLICY "Project members can upload project files" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'projeto-arquivos' AND public.can_access_projeto_arquivos(auth.uid(), public.projeto_id_from_path(name)));

DROP POLICY IF EXISTS "Managers can read projeto_arquivos" ON public.projeto_arquivos;
DROP POLICY IF EXISTS "Admins can insert projeto_arquivos" ON public.projeto_arquivos;
CREATE POLICY "Project members can read projeto_arquivos" ON public.projeto_arquivos FOR SELECT TO authenticated
  USING (public.can_access_projeto_arquivos(auth.uid(), projeto_id));
CREATE POLICY "Project members can insert projeto_arquivos" ON public.projeto_arquivos FOR INSERT TO authenticated
  WITH CHECK (public.can_access_projeto_arquivos(auth.uid(), projeto_id));