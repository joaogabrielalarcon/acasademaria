# Caixa V2 Etapa 1: o que existe e o que falta

Aviso: na rodada anterior o plano foi aprovado e já apliquei a migration 0025 (itens 1 e 2 abaixo). Nada mais foi feito.

## (a) Reusa
- financeiro_movimentacoes (hoje 0 linhas; financeiro_parcelas também 0), com conta, categoria_id, projeto, cliente, colaborador, área, parcela_id, recorrencia_id, transferencia_id, revisar, origem, id_externo e 19 índices.
- audit_status_changes (67 linhas, só inserção), já alimentada por fin1_audit_movement.
- financeiro_categorias (36, já com "Pessoal, fora da empresa" e as de transferência) e financeiro_contas (FIN-1.1, sem mudança).
- financeiro_operar, financeiro_saldos, financeiro_saldos_linhas, financeiro_resumo e fin1_authorized(true), que corta totais fora de admin e diretor.
- Bucket financeiro-comprovantes (privado, link de 5 min), pg_trgm com 4 índices, catalogo_apelidos e nome_alternativo.

## (b) Cria ou altera, na ordem
1. FEITO: audit_status_changes ganha acao, antes e depois; gatilho único audit_row_changes em movimentações, contas, categorias e dados_pagamento; chaves bancárias mascaradas no histórico.
2. FEITO: dados_pagamento com RLS do Caixa, exatamente um favorecido, um principal ativo, confirmação zerada ao mudar a chave, confirmar só admin e diretor.
3. Movimentações: dados_pagamento_id, destino_pagamento_snapshot, parcela_numero, parcela_total, numero_documento, codigo_barras, documento_path; categoria legada sem padrão e fora do contrato CASH_FIELDS.
4. Centro de custo: CHECK projeto OU área com as exceções, NOT VALID; gatilho que liga o cliente do projeto e marca revisar quando falta centro.
5. Categorias: status, criada_por, mesclada_em_id e função de aprovar ou mesclar.
6. Colaboradores: pagar_pela_conta_id, situacao_registro, data_registro, com corte por coluna.
7. Funções: caixa_lista (50 por página, cursor), caixa_detalhe, caixa_catalogos, copiar dado de pagamento, lote, repetir e parcelar, editar série, sugestões, criar fornecedor, projeto e cliente com parecidos, pendências do Meu Dia.
8. Índices: parcial em vencimento em aberto e trigramas na descrição.
9. Conector e Mafe na camada compartilhada.

## R2
Hoje listCash lê a tabela direto (30 por página) e só saldos e resumo vêm de função. Na V2 a lista, a contagem e a soma por grupo saem de caixa_lista; a soma volta vazia se fin1_authorized(true) for falso. A exportação passa pela mesma função.

## (c) Riscos
- As tabelas do Caixa estão vazias: os CHECK novos não barram linha antiga. Entram NOT VALID para não travar a importação do Conta Azul.
- As 67 linhas de auditoria não mudam; as colunas novas são opcionais.
- O corte de colunas em colaboradores pode quebrar Equipe e Escala onde há select amplo; mapear antes.
- A saída automática do estoque não pode ser recusada por falta de centro: entra com revisar.
- Mesclar categoria não se desfaz com facilidade: exige confirmação.

## (d) Decisões suas
1. Importação do Conta Azul sem centro de custo: entra com revisar, igual aos antigos?
2. Duplicado no lançar vários: só avisa ou pede confirmação linha a linha?
3. Parcelar: o valor digitado é o total (divide) ou o de cada parcela?
4. Saldo inicial das contas: o administrativo pode lançar sem depois ver o saldo?
5. Colaborador sem área cadastrada: a sugestão fica vazia?
