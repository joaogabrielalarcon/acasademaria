CREATE OR REPLACE FUNCTION public.sync_projeto_to_crm() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_new_crm_status text;
BEGIN
 IF OLD.status IS NOT DISTINCT FROM NEW.status THEN RETURN NEW; END IF;
 IF NEW.tipo='manutencao' THEN RETURN NEW; END IF;
 v_new_crm_status=CASE NEW.status
  WHEN 'aprovado' THEN 'Aprovado'
  WHEN 'em_execucao' THEN 'Em Execução'
  WHEN 'concluido' THEN 'Concluído'
  WHEN 'nao_aprovado' THEN 'Não Aprovado'
  ELSE NULL END;
 IF v_new_crm_status IS NULL THEN RETURN NEW; END IF;
 UPDATE public.crm_cards_deprecated SET status=v_new_crm_status,updated_at=now() WHERE projeto_id=NEW.id AND status IS DISTINCT FROM v_new_crm_status;
 RETURN NEW;
END $$;