DO $mig$
DECLARE v_def text := pg_get_functiondef('public.caixa_resumo(date)'::regprocedure);
BEGIN
  IF position('''a_revisar'', (SELECT count(*) FROM public.financeiro_movimentacoes WHERE status <> ''cancelado'' AND revisar)' IN v_def) = 0 THEN
    RAISE EXCEPTION 'caixa_resumo: trecho a_revisar não encontrado';
  END IF;
  v_def := replace(v_def,
    '''a_revisar'', (SELECT count(*) FROM public.financeiro_movimentacoes WHERE status <> ''cancelado'' AND revisar)',
    '''a_revisar'', (SELECT count(*) FROM ab WHERE ab.revisar)');
  EXECUTE v_def;
END $mig$;