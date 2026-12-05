# Caixa V2 · Etapa 1 (itens 1 a 14), comparação com o que existe

## (a) O que já existe e será reusado
- financeiro_movimentacoes: já tem conta, categoria_id, projeto, cliente, colaborador, área, parcela, recorrencia_id, transferencia_id, revisar, origem, id_externo e 19 índices (conta, projeto, área, categoria, vencimento com status). **Hoje está vazia (0 linhas)**, e financeiro_parcelas também.
- audit_status_changes (67 linhas, só inserção) já recebe o Caixa via fin1_audit_movement. Vira a base da R1.
- financeiro_categorias (36, com "Pessoal, fora da empresa" e as duas de transferência), financeiro_contas (FIN-1.1, sem mudança).
- financeiro_operar (motor único de baixa, parcial, cancelamento), financeiro_saldos, financeiro_saldos_linhas, financeiro_resumo e fin1_authorized(p_totals), que já corta totais para quem não é admin ou diretor.
- Bucket financeiro-comprovantes (privado, link de 5 min), pg_trgm já instalado (4 índices), catalogo_apelidos, nome_alternativo.

## (b) O que será criado ou alterado, na ordem
1. Auditoria: estender audit_status_changes (acao, campos antes e depois em jsonb, índice por tabela, registro e data), uma função de gatilho genérica, leitura admin e diretor, administrativo só no Caixa.
2. dados_pagamento: tabela nova, RLS admin, diretor e administrativo, CHECK "exatamente um favorecido", único principal ativo, gatilho que zera confirmado ao mudar banco, agência, conta ou chave, confirmar só admin e diretor.
3. Movimentações: dados_pagamento_id, destino_pagamento_snapshot, parcela_numero, parcela_total, numero_documento, codigo_barras, documento_path; categoria legada sem padrão e fora do contrato de gravação.
4. Centro de custo: CHECK projeto OU área com exceções, criado NOT VALID; gatilho liga cliente do projeto; antigos e importados sem centro recebem revisar.
5. Categorias: status, criada_por, mesclada_em_id; função de aprovar e mesclar (move os lançamentos).
6. Colaboradores: pagar_pela_conta_id, situacao_registro, data_registro, com corte por coluna como no catálogo.
7. Funções: caixa_lista (50 por página, cursor, contagem e soma por grupo, soma vazia fora de admin e diretor), caixa_detalhe, caixa_catalogos, copiar dado de pagamento (recusa não confirmado), lançar vários, repetir e parcelar, editar série, sugestões, criar fornecedor, projeto e cliente com parecidos, pendências do Meu Dia.
8. Índices: parcial em vencimento em aberto, trigramas em descrição, auditoria.
9. Conector e Mafe pela camada compartilhada, mesmas regras.

## R2 no servidor
Toda soma, saldo e resumo sai só de funções que checam fin1_authorized(true) e devolvem vazio. Lista e exportação deixam de ler a tabela direto (hoje listCash faz select direto, 30 por página) e passam por caixa_lista.

## (c) Riscos para os dados
- Como as movimentações e parcelas estão vazias, os CHECK novos não barram nada hoje. Mesmo assim entram NOT VALID e são validados depois, para a importação do Conta Azul não falhar.
- Estender audit_status_changes sem mexer nas 67 linhas atuais; colunas novas opcionais.
- Corte de colunas em colaboradores pode quebrar Equipe e Escala se lerem com select amplo; mapear antes.
- Gatilho de centro de custo não pode recusar o lançamento automático do estoque (vai com revisar).
- Mesclar categoria é irreversível na prática: pedir confirmação.

## (d) Decisões suas
1. Importados sem centro de custo: aceitar com revisar (spec) também na importação em massa do Conta Azul?
2. Administrativo lê a auditoria do Caixa inteira ou só dos lançamentos, sem dados_pagamento?
3. Saldo inicial das contas: administrativo pode cadastrar sem vê-lo depois?
4. Lançar vários com possível duplicado: só avisa ou exige confirmação por linha?
5. Parcelar: valor informado é o total (divide) ou o da parcela?
