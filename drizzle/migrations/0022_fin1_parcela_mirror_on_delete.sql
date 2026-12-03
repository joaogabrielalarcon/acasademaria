CREATE OR REPLACE FUNCTION public.fin1_sync_parcela() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p uuid; recebido numeric; pendentes integer; ativos integer; dt date; anchor uuid;
BEGIN
 p=CASE WHEN TG_OP='DELETE' THEN OLD.parcela_id ELSE NEW.parcela_id END;
 IF p IS NULL THEN RETURN COALESCE(NEW,OLD); END IF;
 SELECT COALESCE(sum(valor) FILTER(WHERE status='realizado'),0),count(*) FILTER(WHERE status='previsto'),count(*) FILTER(WHERE status<>'cancelado'),max(data_pagamento) FILTER(WHERE status='realizado') INTO recebido,pendentes,ativos,dt FROM public.financeiro_movimentacoes WHERE parcela_id=p;
 SELECT id INTO anchor FROM public.financeiro_movimentacoes WHERE parcela_id=p ORDER BY created_at,id LIMIT 1;
 UPDATE public.financeiro_parcelas SET movimentacao_id=anchor,valor_recebido=recebido,data_pagamento=dt,status=CASE WHEN ativos=0 AND anchor IS NOT NULL THEN 'cancelado' WHEN pendentes=0 AND recebido>=valor AND recebido>0 THEN 'pago' ELSE 'pendente' END WHERE id=p;
 RETURN COALESCE(NEW,OLD);
END $$;