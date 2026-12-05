DO $do$
DECLARE d text; n text;
  extra_cols text := ',dados_pagamento_id,parcela_numero,parcela_total,numero_documento,codigo_barras,documento_path';
BEGIN
  SELECT pg_get_functiondef('public.financeiro_operar(text,jsonb,uuid[],text,boolean)'::regprocedure) INTO d;
  n := regexp_replace(d, 'v\.categoria\s*=\s*''outros''\s*;', '', 'g');
  IF n = d THEN RAISE EXCEPTION 'patch 1'; END IF; d := n;
  -- main insert
  n := regexp_replace(d, 'recorrencia_id,\s*origem,\s*id_externo,\s*revisar,\s*observacoes\)\s*VALUES\s*\(\s*v\.id', 'recorrencia_id,origem,id_externo,revisar,observacoes'||extra_cols||') VALUES(v.id');
  IF n = d THEN RAISE EXCEPTION 'patch 2'; END IF; d := n;
  n := regexp_replace(d, 'r\.revisar,\s*r\.observacoes\)\s*RETURNING', 'r.revisar,r.observacoes,r.dados_pagamento_id,r.parcela_numero,r.parcela_total,r.numero_documento,r.codigo_barras,r.documento_path) RETURNING');
  IF n = d THEN RAISE EXCEPTION 'patch 3'; END IF; d := n;
  -- edit
  n := regexp_replace(d, 'categoria\s*=\s*r\.categoria\s*,', '');
  IF n = d THEN RAISE EXCEPTION 'patch 4'; END IF; d := n;
  n := regexp_replace(d, 'observacoes\s*=\s*r\.observacoes\s+WHERE\s+id\s*=\s*current_id',
    'observacoes=r.observacoes,dados_pagamento_id=r.dados_pagamento_id,parcela_numero=r.parcela_numero,parcela_total=r.parcela_total,numero_documento=r.numero_documento,codigo_barras=r.codigo_barras,documento_path=r.documento_path WHERE id=current_id');
  IF n = d THEN RAISE EXCEPTION 'patch 5'; END IF; d := n;
  n := regexp_replace(d, 'observacoes\s*=\s*r\.observacoes\s+WHERE\s+recorrencia_id',
    'observacoes=r.observacoes,projeto_id=r.projeto_id,area_id=r.area_id,forma_pagamento=r.forma_pagamento WHERE recorrencia_id');
  IF n = d THEN RAISE EXCEPTION 'patch 6'; END IF; d := n;
  -- partial payment remainder keeps the new fields
  n := regexp_replace(d, 'recorrencia_id,\s*origem,\s*revisar,\s*observacoes\)\s*VALUES\s*\(\s*v\.tipo,\s*v\.categoria,', 'recorrencia_id,origem,revisar,observacoes'||extra_cols||') VALUES(v.tipo,v.categoria,');
  IF n = d THEN RAISE EXCEPTION 'patch 7'; END IF; d := n;
  n := regexp_replace(d, 'v\.recorrencia_id,\s*v\.origem,\s*v\.revisar,\s*v\.observacoes\)', 'v.recorrencia_id,v.origem,v.revisar,v.observacoes,v.dados_pagamento_id,v.parcela_numero,v.parcela_total,v.numero_documento,v.codigo_barras,v.documento_path)');
  IF n = d THEN RAISE EXCEPTION 'patch 8'; END IF; d := n;
  -- settlement may name the payment destination and document
  n := regexp_replace(d, 'comprovante_path\s*=\s*COALESCE\(p_dados->>''comprovante_path'',\s*comprovante_path\)',
    'comprovante_path=COALESCE(p_dados->>''comprovante_path'',comprovante_path),dados_pagamento_id=COALESCE(NULLIF(p_dados->>''dados_pagamento_id'','''')::uuid,dados_pagamento_id),numero_documento=COALESCE(NULLIF(p_dados->>''numero_documento'',''''),numero_documento),forma_pagamento=COALESCE(NULLIF(p_dados->>''forma_pagamento'',''''),forma_pagamento)');
  IF n = d THEN RAISE EXCEPTION 'patch 9'; END IF; d := n;
  EXECUTE d;
END $do$;