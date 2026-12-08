# Caixa V2 · banco complementar (antes da Leva 2)

## Já existe e será reusado
- financeiro_contas (banco, agencia, numero, titular, empresa); ganha só os 3 campos novos.
- financeiro_operar com baixa parcial (cria "(saldo pendente)" previsto) e cancelar; caixa_lista com abas pagar, receber, extrato e soma cortada por fin1_authorized(true).
- financeiro_saldos, financeiro_resumo, caixa_pendencias (a revisar, sem conta, dados a confirmar, colaborador sem área), caixa_confirmar_dado.
- dados_pagamento com ativo, confirmado, confirmado_por; trilha única audit_row_changes (antes e depois, chaves mascaradas).
- colaboradores.area_id e pagar_pela_conta_id via colaborador_financeiro; categoria Salários existe (1 linha).
- Base hoje vazia: 0 lançamentos, então regras novas não atingem dados antigos.

## Migrations, nesta ordem
1. contas_dados_recebimento: chave_pix, tipo_chave (CHECK das 5 opções), documento_titular em financeiro_contas; GRANT de leitura por coluna aos papéis do Caixa; UPDATE só admin e diretor (policy + gatilho que recusa mudança desses campos por administrativo). Chave mascarada na auditoria.
2. baixa_vinculo: coluna baixa_origem_id em financeiro_movimentacoes (o restante parcial hoje não aponta para o original, só pela descrição) com índice; financeiro_operar passa a gravá-la.
3. desfazer_baixa: ação 'desfazer_baixa' no financeiro_operar (admin, diretor, administrativo; motivo obrigatório). Volta para previsto, limpa data_pagamento, conta da baixa não, snapshot e comprovante ficam no histórico. Restante previsto: soma valor no original e cancela o restante com motivo automático. Restante realizado: recusa com a frase pedida. Transferência: desfaz o par junto. Parcela recalcula pelo gatilho de sincronização existente.
4. caixa_lista_cancelados: filtro incluir_cancelados aceito só em extrato; cancelados entram na lista e ficam fora de toda soma e contagem de grupo.
5. caixa_resumo: função SECURITY DEFINER única com contagens, até 5 itens por fila em "Exige você agora" (com valor da linha, visível para os dois papéis como já é na lista), próximos 7 dias, pendências e realizados do mês; somas, saldo por empresa, previsto do fim do mês, entradas, saídas e resultado por competência só com fin1_authorized(true), null para os demais.
6. recusar_dado: caixa_recusar_dado(id, motivo), admin e diretor, só não confirmado; grava ativo=false, recusado_por, recusado_em, motivo_recusa (colunas novas); histórico pelo gatilho.
7. caixa_base_folha(mes): colaboradores ativos com área, conta pagadora e último valor realizado em Salários no mês anterior; só papéis do Caixa.
8. check_inactive_clients: aceitar execução sem usuário quando o chamador é o próprio banco (current_user postgres no cron), manter recusa para quem não é admin; REVOKE EXECUTE de anon, authenticated e public.

Depois: camada compartilhada (operations/caixa.ts) com desfazer, recusar e resumo para Mafe e conector; testes de papel em SQL com rollback.

## Riscos
- Desfazer baixa mexe em parcela e conclusão automática de projeto: projeto concluído por parcela paga não volta sozinho a ativo.
- Baixas parciais anteriores à migration 2 não terão vínculo; hoje são zero, risco nulo.
- caixa_resumo duplica parte do financeiro_resumo; manter as duas coerentes por teste.
- Liberar cron por current_user exige que nenhuma rota pública chame a função como postgres; o REVOKE fecha isso.

## Dúvidas
1. Desfazer baixa apaga o comprovante anexado ou ele fica guardado só no histórico?
2. Projeto concluído pela parcela paga deve reabrir ao desfazer?
3. Dado recusado pode ser reativado depois ou precisa cadastro novo?
4. Base da folha: "mês anterior" ao mês escolhido na tela ou ao mês atual? Somar vários salários do mesmo colaborador ou pegar o último?
5. "Exige você agora" no Resumo mostra valor da linha ao administrativo (ele já vê valor por linha)? Assumi que sim.
