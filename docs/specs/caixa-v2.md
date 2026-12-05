# SPEC CAIXA V2 · v2.1 · 05/12/2026
(fonte da verdade da rodada; as mensagens de cada etapa só apontam para cá)

Objetivo: o Caixa substitui de vez o Conta Azul e a planilha provisória. A equipe lança, paga e confere no Caixa todo dia; o João vê saldo e soma.
Siga as REGRAS FIXAS do Project Knowledge. Reconstrua com os componentes que já existem (shadcn/ui, primitives, blocks) e os tokens do index.css; não converta HTML nem crave cor ou tamanho. Nomes, valores e pessoas do desenho de referência são ilustrativos.

## REGRAS GERAIS (valem para todas as etapas)

R1. Rastro. Toda criação, alteração, baixa, cancelamento, confirmação e desativação em financeiro_movimentacoes, dados_pagamento, financeiro_categorias, financeiro_contas, fornecedores, colaboradores (campos novos) e projetos criados pelo Caixa grava quem fez, quando, a ação e o valor antes e depois de cada campo alterado. Uma tabela de auditoria genérica alimentada por uma única função de gatilho, só de inserção (ninguém edita nem apaga), leitura para admin e diretor (e administrativo nos registros do Caixa). Se audit_status_changes servir de base, reuse ou estenda em vez de criar outra. Nada é apagado de verdade: cancelar ou desativar.

R2. Papéis. Caixa: admin, diretor e administrativo. Saldo, soma de grupo e Resumo: só admin e diretor, cortados NO SERVIDOR (a função devolve vazio para os outros papéis, não é a tela que esconde). Dados de pagamento: admin, diretor e administrativo. Arquitetura, gestão de campo e campo não acessam o Caixa.

R3. Velocidade (o Caixa já nasce no padrão; não deixar para depois):
- V1. Uma chamada por tela: função caixa_lista(aba, filtros, cursor) devolve uma página de 50 linhas, só com as colunas da linha, mais a contagem por grupo e, para admin e diretor, a soma por grupo.
- V2. Detalhe sob demanda: expandir chama caixa_detalhe(id) (campos, documentos, histórico). O dado de pagamento nunca vem na lista: só no clique de Copiar ou ao expandir, por função que confere o papel.
- V3. Catálogos (contas ativas, categorias, áreas, projetos ativos com cliente) numa função só, cache de 10 minutos.
- V4. Busca no servidor, espera de 250 ms entre teclas, até 8 resultados, índice de trigramas.
- V5. Ações otimistas (dar baixa, lançar, editar, cancelar): a tela muda na hora e reverte com aviso se o servidor recusar; invalida só as consultas afetadas.
- V6. Ao trocar aba ou filtro, o dado anterior fica visível até o novo chegar; sem skeleton ao voltar para o que já foi visto.
- V7. Índices: parcial em data_vencimento para lançamentos em aberto; conta_id, projeto_id, area_id, categoria_id; auditoria por (tabela, registro_id, data).
- V8. Rota do Caixa e tela Lançar vários carregadas sob demanda (lazy).
- V9. Anexos: envio direto ao storage, imagem reduzida no navegador (lado maior 1600 px) antes de subir, URL assinada só ao abrir.

R4. Linguagem visual: DESIGN.md v2.0 e o PDF "Caixa · Leva 1.2" (enviado na etapa 2a). Onde divergirem, vale esta spec.

R5. Testes de papel em SQL: simule cada papel dentro de transação com rollback; nenhuma conta de teste é criada antes da Etapa 3.

## ETAPA 1 · BANCO E REGRAS (sem tela)

0. Dependências com aviso crítico: proxy-addr 2.0.8 ou superior e cross-spawn 7.1.0 ou superior; lint, build e conector MCP funcionando.
1. Contas: já ajustadas na FIN-1.1; não mude. Contas inativas aparecem só no filtro do Extrato, num grupo "Inativas".
2. dados_pagamento ligada a fornecedor_id OU colaborador_id (exatamente um): tipo ('pix'|'conta'), chave_pix, tipo_chave ('cnpj'|'cpf'|'email'|'telefone'|'aleatoria'), banco, agencia, conta, tipo_conta, titular, documento_titular, apelido, principal, confirmado (padrão false), confirmado_por, confirmado_em, ativo. Um principal ativo por favorecido. Nunca em log, erro visível ou resposta da Mafe para papel sem acesso.
   - Trava: criar ou alterar banco, agência, conta ou chave volta confirmado = false; só admin e diretor confirmam. Dado não confirmado NÃO pode ser copiado nem usado na baixa até ser confirmado.
   - Pendências de confirmação aparecem no Meu Dia de admin e diretor, com confirmar em um clique.
   - financeiro_movimentacoes ganha dados_pagamento_id e destino_pagamento_snapshot (jsonb), gravados na baixa.
3. Colaboradores: pagar_pela_conta_id (fk financeiro_contas; a empresa vem da conta) e situacao_registro ('experiencia'|'registrado') com data_registro. Só admin, diretor e administrativo veem e editam.
4. Centro de custo: todo lançamento tem projeto_id OU area_id (exatamente um), exceto transferência entre contas e "Pessoal, fora da empresa". Antigos e importados sem centro ficam com revisar = true, sem bloquear. Escolher projeto liga o cliente do projeto ao lançamento.
   - Sugestão marcada como sugerida e trocável, NUNCA pelo fornecedor: (a) herda o projeto da origem (parcela, solicitação de compra, recebimento, orçamento); (b) favorecido colaborador → área dele; (c) recorrência → centro da série; (d) nome de projeto ativo na descrição → "sugerido pela descrição". Sem nenhum: vazio e obrigatório.
5. Categoria com aprovação: financeiro_categorias ganha status ('aprovada'|'pendente'|'mesclada'), criada_por, mesclada_em_id. Papel financeiro cria categoria nova, que nasce pendente e já pode ser usada. Admin e diretor aprovam ou mesclam; ao mesclar, os lançamentos passam para a escolhida. Pendências no Meu Dia de admin e diretor.
6. Sugestões no lançamento: categoria pela última usada com o favorecido (aqui pode ser pelo fornecedor); conta e forma pelas últimas usadas com ele; competência = mês do vencimento quando não informada.
7. Documento do lançamento: anexar boleto, NF ou contrato (bucket privado, mesmas regras), mais numero_documento e codigo_barras (linha digitável). O comprovante de pagamento continua separado e vem na baixa.
8. Repetir e parcelar: (a) "repetir todo mês até [data]", mesmo recorrencia_id; (b) "parcelar em N vezes", dividindo o total com parcela_numero e parcela_total ("1/3"), centavos de diferença na última. Editar um da série pergunta "só este" ou "este e os próximos".
9. Lançar vários: função que grava o lote numa transação, com auditoria, apontando possível duplicado (mesmo favorecido, valor e vencimento).
10. Criar sem sair: funções para criar fornecedor (nome, CNPJ ou CPF, dado de pagamento opcional nascendo não confirmado), projeto (nome, tipo, cliente obrigatório) e cliente (nome, CPF ou CNPJ, telefone), cada uma devolvendo antes os parecidos (nome, nome_alternativo, catalogo_apelidos, trigramas).
11. Funções da R3 (caixa_lista, caixa_detalhe, catálogos, copiar dado de pagamento) e índices da V7.
12. Busca por descrição e por nome de favorecido, cliente, projeto e área.
13. Coluna legada financeiro_movimentacoes.categoria: opcional, sem padrão, sem novas gravações.
14. Conector e Mafe: tudo acima pela camada compartilhada, mesmas regras de papel, confirmação humana para dinheiro.

## ETAPA 2a · A TELA DO DIA A DIA

15. Tokens do DESIGN.md v2.0 no index.css: secundário #736A64; secundário dentro de campo #6B625C; âmbar #92601A (aviso não urgente, nunca dentro de campo); perigo carmim #A8172E; pago e recebido em marinho, sem verde de status. Contraste AA.
16. Topo: título; seletor de mês; Transferir, Lançar vários e Lançar; frase-resumo em Cormorant (números em Inter) com linha de apoio; faixa de saldos por empresa com "Ocultar valores" (só admin e diretor).
17. Filtros: busca e botão "Filtros" que abre painel (conta, centro de custo, categoria, área, projeto, critério de data, a revisar); filtros ativos viram chips removíveis.
18. Tabela estilo planilha (A pagar, A receber, Extrato), densa, cabeçalhos clicáveis para ordenar. Colunas:
   Vencimento (carmim se vencido, terracota se vence hoje, "em X dias" pequeno) · Favorecido (descrição curta embaixo, menor; marca "A revisar") · Centro de custo · Pagar pela · Valor (à direita, sinal sem cor) · Copiar (um clique copia o dado de pagamento sem mostrá-lo: chave Pix, linha digitável ou conta, conforme a forma; ícone de Pix ou boleto; toast "Dados copiados"; sem dado: "Cadastrar dados"; não confirmado: bloqueado com "Aguardando confirmação") · Dar baixa · expandir.
   Observação = ícone de balão com o texto ao passar o mouse; anexo = ícone de clipe. Sem colunas de observação e categoria.
   A pagar e A receber: bloco "Exige você agora" (Vencidos, Hoje) e "Próximos vencimentos" (Próximos 7 dias, Depois), recolhíveis, com contagem (soma só admin e diretor). Seleção em lote com barra no rodapé.
   Expandir abre a linha ali mesmo: todos os campos, dados de pagamento, documentos, histórico (quem lançou, quem alterou o quê e quando) e Editar, Duplicar, Anexar comprovante, Cancelar.
19. Dar baixa: data, Pago pela conta (vem da prevista), Pagar para (dado principal, Copiar), valor pago (menor: "Fica R$ X em aberto para [data]" com "Mudar a data"), forma, documento, comprovante. Em lote: forma vale para todos, um comprovante para todos, pendências de dado no topo.
20. Estados: vazio com ícone de broto, sem emoji ("Nada vencido. Tudo em dia."); skeleton só na primeira carga; erro com "Tentar novamente"; paginação.

## ETAPA 2b · LANÇAR E CRIAR SEM SAIR

21. Painel lateral à direita (cerca de 520 px), lista visível ao lado. Ordem: Saída/Entrada · Favorecido (com o dado principal embaixo; em entrada, cliente) · Valor (grande) · Descrição curta · Centro de custo (projeto mostrando o cliente, ou área; sugerido; obrigatório) · Categoria (um campo: digitar filtra, clicar navega, "Criar categoria" no fim) · Vencimento e "Já foi pago?" (se sim: data, conta, comprovante; se não, nada de comprovante) · Pagar pela conta · Forma de pagamento que se adapta (Pix: chave do favorecido com copiar; Boleto: anexar e linha digitável; Transferência: conta do favorecido; sem dado: "Cadastrar dados de pagamento") · Documento (NF, boleto ou contrato e número) · recolhido "Repetir ou parcelar" (até [calendário], com resumo "12 lançamentos, de dez/26 a nov/27, todo dia 10"; ou N vezes) · recolhido "Mais detalhes" (observações, competência).
   Frase de resumo antes de salvar ("Saída de R$ 6.177,50 para Vivá · Obra Alexandre Bichir · vence 10/12 · PJ MFM · Safra · Pix"). "Salvar e lançar outro" (mantém favorecido e centro) e "Salvar". Cmd+Enter salva; Tab segue a ordem.
22. Criar sem sair: em Favorecido, Centro de custo (projeto e, dentro dele, cliente) e Categoria, digitar o que não existe mostra antes "Você quis dizer..." e depois "Cadastrar", que abre um segundo painel empilhado; ao salvar, fecha e já fica escolhido. Esc fecha uma camada por vez. Componente reutilizável para o resto do sistema.
23. Ficha do colaborador: os campos do item 3 (só admin, diretor e administrativo).

## ETAPA 2c · LANÇAR VÁRIOS E CELULAR

24. Lançar vários: tela cheia; cabeçalho comum (centro de custo, tipo, categoria padrão, pagar pela conta, forma); grade editável por teclado (Tab, Enter, colar de planilha); linha com favorecido (criar sem sair), descrição, valor, vencimento, documento; prévia com incompletos e duplicados; soma só admin e diretor.
25. Celular (390 px): tabela vira cartões; Copiar e Dar baixa com 44 px; painel de lançamento em tela cheia, um bloco por vez; Lançar fixo no canto.

## ETAPA 3 · CONFERÊNCIA FINAL

26. Criar só duas contas de teste (admin e administrativo), com uma autorização. Um passe de navegador ponta a ponta: lançar com centro sugerido e categoria nova; aprovar e mesclar categoria; criar fornecedor e projeto sem sair; repetir até data; parcelar em 3; Lançar vários com colagem; copiar dado (bloqueado se não confirmado); baixa parcial com snapshot; histórico mostrando quem alterou; administrativo sem saldo nem soma; celular.
27. Apagar contas e dados de teste listando dependências. Varredura de segurança refeita. Não publicar.

FORA DESTA RODADA (Caixa V3): leitura automática de boleto, NF e holerite; modelos de lote de folha e adiantamento; baixa em lote com leitura de comprovante.
