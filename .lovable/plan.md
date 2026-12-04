# Diagnóstico de segurança (só leitura, nada alterado)

Varredura de 04/12/2026: 12 achados de nível erro no banco, 2 críticos nas dependências e 0 erro no linter (o linter só trouxe avisos). Nenhum achado deixa alguém **sem login** ler ou alterar dados. Todos exigem uma conta ativa no sistema.

## Achados

| nº | Achado | Nível | Objeto | O que alguém mal-intencionado consegue de fato | Dado exposto | Idade | Correção proposta e risco de quebrar tela |
|---|---|---|---|---|---|---|---|
| 1 | Qualquer usuário logado lê todos os fornecedores | Erro | tabela fornecedores | Qualquer usuário logado, inclusive operador_campo, pode copiar a lista inteira: nome, CNPJ, e-mail e telefone | Dado de contato de empresas (pessoal se for MEI/pessoa física) | Antigo | Leitura completa só para admin, administrativo, gestor e diretor; demais papéis veem só nome via a busca existente. Risco médio: seletores de fornecedor no diário e na cotação |
| 2 | Qualquer usuário logado lê todos os atendentes | Erro | tabela fornecedor_atendentes | Mesmo caso: nome, e-mail e telefone de pessoas físicas dos fornecedores | Dado pessoal (LGPD) | Antigo | Mesmos quatro papéis mais arquitetura se usar cotação. Risco médio: tela de cotação |
| 3 | Qualquer usuário logado lê todos os insumos | Erro | tabela insumos | Qualquer papel, inclusive campo, lê o preço unitário de cada insumo direto do banco, mesmo com o valor escondido na tela | Valor financeiro (custo) | Antigo | Retirar a coluna de preço da leitura geral e servir preço só aos quatro papéis com valor (como já foi feito no estoque). Risco alto: orçamento, memorial e diário leem o catálogo |
| 4 | Qualquer usuário logado lê todas as plantas | Erro | tabela plantas | Igual ao item 3: preço unitário das plantas visível para qualquer papel | Valor financeiro | Antigo | Mesma correção do item 3. Risco alto pelos mesmos motivos |
| 5 | Leitura geral de movimentações de estoque | Erro | tabela estoque_movimentacoes | Qualquer logado vê quantidades e datas de entrada e saída. Preço e valor total já estão bloqueados (conferido) | Nenhum valor | Antigo; corte de valor já feito | Nenhuma além do que existe. Aceitável |
| 6 | Leitura geral da configuração de aprovadores | Erro | tabela aprovadores_config | Qualquer logado vê quem aprova o quê. Não permite alterar | Nomes internos, sem dinheiro | Antigo | Restringir a gestor para cima. Risco baixo |
| 7 | Leitura geral de dependências entre tarefas | Erro | tabela demanda_dependencias | Vê apenas ligações entre códigos de tarefas, sem o conteúdo delas (o conteúdo continua protegido) | Nenhum | Antigo | Ligar à mesma regra de quem vê a tarefa. Risco baixo |
| 8 | Leitura geral das etapas de processo | Erro | tabela processo_etapas | Vê o passo a passo dos processos internos | Nenhum | Antigo | Aceitável (manual interno da empresa) |
| 9 | Leitura geral do funil | Erro | tabela pipelines | Vê nomes dos funis | Nenhum | Antigo | Aceitável; apenas limpar regras duplicadas |
| 10 | Leitura geral das etapas do funil | Erro | tabela pipelines_etapas | Vê nomes das colunas do funil | Nenhum | Antigo | Aceitável; limpar regras duplicadas |
| 11 | Leitura geral dos tipos de proposta | Erro | tabela tipos_proposta | Vê a lista de tipos de proposta | Nenhum | Antigo | Aceitável |
| 12 | Arquivos de projeto sem dono | Erro | pasta projeto-arquivos | Qualquer logado, inclusive campo, pode **ler e enviar** arquivos de qualquer projeto, mesmo dos que não está alocado (contratos, plantas, propostas). Apagar é só admin | Pode conter dado pessoal de cliente e valores de proposta | Antigo | Ler e enviar só para quem acessa o projeto (mesma regra de alocação da página). Risco médio: aba Arquivos e envio pelo diário |
| 13 | cross-spawn (crítico) | Crítico | pacote do conector Claude | Só explorável rodando em Windows; o conector roda em Linux. Ninguém de fora consegue usar | Nenhum | Antigo | Atualizar para 7.1.0. Risco baixo; testar conector |
| 14 | proxy-addr (crítico) | Crítico | pacote do conector Claude | Permitiria falsear o endereço de origem em um cenário de rede específico; não dá acesso a dados, pois o conector exige login | Nenhum | Antigo | Atualizar para 2.0.8. Risco baixo; testar conector |

Nada disso nasceu na rodada do Caixa. As tabelas novas do Caixa (contas, categorias, movimentações, parcelas, comprovantes) não aparecem como erro. Observação à parte, nível aviso: quatro funções internas do Caixa (fin1_audit_movement, fin1_plan_parcela, fin1_sync_parcela, fin1_transfer_pair) estão chamáveis sem login pelo endereço do banco. São gatilhos e falham quando chamadas fora de uma gravação, então hoje não fazem estrago, mas a permissão deve ser retirada. Esse ponto **é da rodada do Caixa**.

## Grupos

**1. Corrigir já**
- nº 12 arquivos de projeto: campo vê documentos de projetos que não são seus, contra a regra de alocação.
- nº 3 e 4 preço de insumos e plantas: fura o corte de valor para papéis sem valor.
- nº 1 e 2 contatos de fornecedores e atendentes: dado pessoal em LGPD aberto a todos.
- Retirar a chamada sem login das quatro funções do Caixa (aviso, mas é nosso e é trivial, risco zero de tela).

**2. Próxima rodada**
- nº 6 aprovadores e nº 7 dependências de tarefas.
- nº 13 e 14 pacotes do conector, junto com os demais pacotes de nível alto (xlsx, rotas, zod, ws, lodash), com teste do conector e da importação de planilha.

**3. Falso positivo ou aceitável**
- nº 5 estoque: valores já cortados; quantidades são operação de todos.
- nº 8, 9, 10, 11: cadastros de referência sem dado pessoal nem valor; todo usuário precisa ler para a tela funcionar.

## O que impede publicar com tranquilidade
Os itens do grupo 1. Nenhum é invasão de fora, mas três furam regras fixas (alocação, corte de valor, LGPD). Cada correção vira uma rodada pequena, testada por papel (admin, administrativo, operador_campo) antes de publicar.
