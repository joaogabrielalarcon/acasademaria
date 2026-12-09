# Caixa V2 · estrutura e resumo

## O que muda em cada arquivo
- src/pages/Caixa.tsx: abas Resumo, A pagar, A receber, Extrato, com Resumo por padrão e a aba no endereço; topo só com título, frase do dia em contagens, mês só no Resumo e no Extrato, Lançar (abre o formulário atual) e menu ··· (Exportar; Importar só admin); saem Transferir e Lançar vários. A página fica como casca e cada aba vai para um arquivo próprio, carregado sob demanda.
- src/components/caixa/caixa-saldos.tsx (novo): faixa por empresa com Ocultar valores (Resumo) e linha compacta (outras abas); PF vira "Pessoa física"; some para o administrativo.
- src/components/caixa/caixa-resumo.tsx (novo): Exige você agora lado a lado, Próximos 7 dias, Para arrumar, Extrato do mês, aviso de aprovações com Revisar (por enquanto filtra o Resumo) e, só direção, resultado, por empresa, por projeto, por categoria, fluxo e atrasos, com o texto fixo de competência. Sai o uso de cashSummary.
- CaixaGrupos.tsx e CaixaLinhaItem.tsx: rótulos por aba (Projeto ou área, Receber na conta, Receber, Copiar cobrança, entrada sem sinal) e ordenação pedida ao servidor em vez da ordenação local.
- src/components/caixa/caixa-extrato.tsx (novo): agrupado por dia, saldo por conta ao fim do dia (direção) ou contagem (administrativo), conta com grupo Inativas, Mostrar cancelados riscados.
- src/components/caixa/caixa-filtros.tsx (novo): painel Filtros (conta, projeto ou área, categoria, critério de data, a revisar, sem conta, sem dado) com chips, tudo no endereço.
- src/components/caixa/caixa-estados.tsx (novo): primeiro uso, nada vencido, erro com Tentar novamente, sem permissão, sem resultado com Limpar filtros.
- src/services/caixa-v2.ts: tipos e chamadas de caixa_resumo e dos novos parâmetros.

## O que a ordenação da seção inteira exige do servidor
Hoje caixa_lista só ordena por data e o cursor usa (data, id). Ordenar a seção inteira por favorecido, projeto, conta ou valor pede o parâmetro ordem (campo e direção), ordenação dentro de cada grupo e o cursor com (grupo, chave da ordem, id). A chave é texto ou número conforme o campo. Sem isso a ordenação só vale para as 50 linhas carregadas.

## Mudanças de banco necessárias (só funções, sem tabela nova)
1. caixa_lista: parâmetro ordem e cursor genérico; filtros sem_conta, sem_dado e criterio_data (vencimento, pagamento, competência); no Extrato, saldo por conta ao fim de cada dia devolvido só com fin1_authorized(true).
2. caixa_resumo: só direção, por projeto, por categoria, diferença para o mês anterior, saldo no início do mês e hoje, atrasos; para os dois papéis, contagem de aprovações (contas a confirmar e categorias pendentes), devolvida para a direção.
3. Testes de papel em SQL com rollback para as duas funções.

## Riscos
- A troca do cursor pode repetir ou pular linhas entre páginas; precisa de teste com empates de valor.
- Saldo diário por conta no Extrato fica pesado em meses longos; calcular só para os dias da página.
- Mexer em Caixa.tsx inteiro pode quebrar baixa, cancelar e anexo otimistas; manter os mesmos hooks e chaves ["caixa", ...].

## Dúvidas
- O aviso de aprovações aparece também para o administrativo (só contagem) ou só para a direção, como diz a spec?
- Critério de data no Extrato: o padrão é data de pagamento?
- O mês escolhido no Resumo deve valer também quando a pessoa vai do Resumo para A pagar pelo link?
