ALTER TABLE public.colaboradores
  ADD COLUMN IF NOT EXISTS pagar_pela_conta_id uuid REFERENCES public.financeiro_contas(id),
  ADD COLUMN IF NOT EXISTS situacao_registro text CHECK (situacao_registro IN ('experiencia','registrado')),
  ADD COLUMN IF NOT EXISTS data_registro date;
CREATE INDEX IF NOT EXISTS colaboradores_pagar_pela_conta_idx ON public.colaboradores (pagar_pela_conta_id);

REVOKE SELECT, INSERT, UPDATE ON public.colaboradores FROM authenticated;
GRANT SELECT (id,nome,cargo,ativo,created_at,area,telefone,endereco,cidade,estado,cep,maquinas_ids,tamanho_camiseta,tamanho_calca,tamanho_calcado,observacoes,data_nascimento,cpf,area_id,foto_url,user_id,email,username,created_by,updated_by,sub_equipe,updated_at,possui_conducao,tipo_conducao,possui_cnh,tipo_cnh,tamanho_luva,tipo_vinculo,nota_coordenacao,nota_coordenacao_updated_by,nota_coordenacao_updated_at,data_admissao,cnh_validade) ON public.colaboradores TO authenticated;
GRANT INSERT (id,nome,cargo,ativo,created_at,area,telefone,endereco,cidade,estado,cep,maquinas_ids,tamanho_camiseta,tamanho_calca,tamanho_calcado,observacoes,data_nascimento,cpf,area_id,foto_url,user_id,email,username,created_by,updated_by,sub_equipe,updated_at,possui_conducao,tipo_conducao,possui_cnh,tipo_cnh,tamanho_luva,tipo_vinculo,nota_coordenacao,nota_coordenacao_updated_by,nota_coordenacao_updated_at,data_admissao,cnh_validade) ON public.colaboradores TO authenticated;
GRANT UPDATE (nome,cargo,ativo,area,telefone,endereco,cidade,estado,cep,maquinas_ids,tamanho_camiseta,tamanho_calca,tamanho_calcado,observacoes,data_nascimento,cpf,area_id,foto_url,user_id,email,username,created_by,updated_by,sub_equipe,updated_at,possui_conducao,tipo_conducao,possui_cnh,tipo_cnh,tamanho_luva,tipo_vinculo,nota_coordenacao,nota_coordenacao_updated_by,nota_coordenacao_updated_at,data_admissao,cnh_validade) ON public.colaboradores TO authenticated;

CREATE OR REPLACE FUNCTION public.colaborador_financeiro(p_ids uuid[])
RETURNS TABLE(id uuid, pagar_pela_conta_id uuid, empresa text, situacao_registro text, data_registro date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.pagar_pela_conta_id, fc.empresa, c.situacao_registro, c.data_registro
  FROM public.colaboradores c LEFT JOIN public.financeiro_contas fc ON fc.id = c.pagar_pela_conta_id
  WHERE public.fin1_authorized(false) AND c.id = ANY(p_ids)
$$;
REVOKE EXECUTE ON FUNCTION public.colaborador_financeiro(uuid[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.colaborador_financeiro(uuid[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.colaborador_financeiro_salvar(p_id uuid, p_conta uuid, p_situacao text, p_data_registro date)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_old record;
BEGIN
  IF NOT public.fin1_authorized(false) THEN RAISE EXCEPTION 'Sem acesso ao financeiro.' USING ERRCODE='42501'; END IF;
  IF p_situacao = 'registrado' AND p_data_registro IS NULL THEN RAISE EXCEPTION 'Informe a data do registro.'; END IF;
  SELECT pagar_pela_conta_id, situacao_registro, data_registro INTO v_old FROM public.colaboradores WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Colaborador não encontrado.'; END IF;
  UPDATE public.colaboradores SET pagar_pela_conta_id = p_conta, situacao_registro = p_situacao, data_registro = p_data_registro, updated_at = now(), updated_by = auth.uid() WHERE id = p_id;
  INSERT INTO public.audit_status_changes(entity_table, entity_id, acao, antes, depois, changed_by, changed_by_nome)
  VALUES ('colaboradores', p_id, 'update',
    jsonb_build_object('pagar_pela_conta_id', v_old.pagar_pela_conta_id, 'situacao_registro', v_old.situacao_registro, 'data_registro', v_old.data_registro),
    jsonb_build_object('pagar_pela_conta_id', p_conta, 'situacao_registro', p_situacao, 'data_registro', p_data_registro),
    auth.uid(), (SELECT nome FROM public.profiles WHERE id = auth.uid()));
END $$;
REVOKE EXECUTE ON FUNCTION public.colaborador_financeiro_salvar(uuid, uuid, text, date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.colaborador_financeiro_salvar(uuid, uuid, text, date) TO authenticated;