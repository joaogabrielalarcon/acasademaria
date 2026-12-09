# SPEC CAIXA V2 · TELAS · v1.2 · 09/12/2026
(Complementa docs/specs/caixa-v2.md, que segue valendo para banco e regras. Referência visual: desenho "Caixa · Leva 2 · v1.2" do Claude Design, em docs/design/. Onde o desenho e esta spec divergirem, vale esta spec. Reconstruir com componentes e tokens; nunca converter o HTML do desenho.)

## 1. Estrutura
- Abas, nesta ordem: Resumo (abre por padrão, para os dois papéis), A pagar, A receber, Extrato. A aba fica no endereço.
- Topo: título "Caixa", frase do dia (só contagens, nunca valor), seletor de mês SÓ no Extrato e no Resumo, botão primário "Lançar" e menu "···" (Exportar planilha; Importar só admin). Não existem botões Transferir e Lançar vários no topo.
- Faixa de saldos por empresa (MFM, Eko Garden, Pessoa física), com "Ocultar valores": SÓ no Resumo e só para admin e diretor. Nas outras abas, uma linha compacta com o total de cada empresa (admin e diretor) ou nada (administrativo).
- Aviso de aprovações (contas a confirmar, categorias novas): só no Resumo, só admin e diretor; "Revisar" abre a tela de Aprovações.
- Para o administrativo não existe buraco: a peça some, o espaço fecha, a contagem ocupa o lugar da soma.

## 2. Resumo (dados: caixa_resumo)
- Exige você agora: A pagar e A receber lado a lado (até 5 itens cada, com valor da linha), contagens; "Abrir A pagar" e "Abrir A receber".
- Próximos 7 dias (contagem e, para direção, soma) com link para a fila filtrada.
- Para arrumar: a revisar, sem conta definida, favorecido sem dado de pagamento; cada item abre a fila filtrada.
- Extrato do mês: contagem de movimentos; para direção, entrou e saiu.
- Só direção: resultado do mês por competência (entradas, saídas, resultado, diferença para o mês anterior), por empresa, por projeto, por categoria, fluxo de caixa (saldo do início, hoje, previsto no fim do mês) e atrasos. Texto fixo explicando competência e o que não entra no resultado.

## 3. Filas (A pagar, A receber)
- Blocos "Exige você agora" (Vencidos, Hoje) e "Próximos vencimentos" (Próximos 7 dias, Depois), recolhíveis, contagem (soma só direção).
- Colunas: Venc. (data e prazo relativo; vencido em carmim, hoje em terracota) · Favorecido (descrição embaixo; selos A revisar, observação, anexo) · Projeto ou área (com cliente; "sem projeto" quando for despesa da empresa) · Pagar pela (A receber: Receber na conta; vazio: "Definir conta") · Valor (saída com menos, entrada sem sinal, sem cor) · Copiar (A receber: "Copiar cobrança") · Dar baixa (A receber: Receber) · menu · seta.
- Copiar: copia o dado sem mostrar; "Aguardando confirmação" quando não confirmado (para direção vira "Confirmar conta"); "Cadastrar dados" sem dado.
- Copiar com forma Boleto: copia a linha digitável do boleto lido (campo codigo_barras), com o rótulo Boleto e o toast Linha digitável copiada. A mesma cópia existe no painel Lançar (ao lado da linha lida), na linha aberta e no Pagar para da janela Dar baixa. Boleto sem linha digitável mostra Ler boleto (anexar o PDF).
- Copiar cobrança: texto pronto com nome do cliente, descrição, valor, vencimento e os dados da conta escolhida em "Receber na conta" (chave Pix e, se houver, banco, agência e conta), assinado "Equipe MFM". Toast "Cobrança copiada · Cole no WhatsApp do cliente".
- Linha aberta: todos os campos (inclui categoria e projeto), dados de pagamento e documentos, de onde veio (link para a origem), histórico do mais recente ao mais antigo ("ver tudo"), ações Editar, Duplicar, Anexar comprovante, Cancelar.
- Ordenação pelo cabeçalho sobre a seção inteira; 50 por vez com "Carregar mais 50".
- Seleção em lote com barra no rodapé: Dar baixa, Cancelar, Limpar.

## 4. Extrato
Agrupado por dia. Para direção, cada dia mostra o saldo de cada conta ao fim do dia; para administrativo, a contagem de movimentos. Filtro de conta com grupo "Inativas". "Mostrar cancelados" (riscados, fora de toda soma). Linha aberta com "Desfazer baixa" no lugar de Cancelar.

## 5. Painel Lançar (painel lateral à direita, lista visível)
- Três modos no topo: "Um lançamento", "Vários de uma vez", "Transferência".
- Campo da assistente no topo: "Conte o que é ou mande o documento" com anexo (foto, PDF, áudio). A assistente lê e preenche; campos preenchidos levam a marca "sugerido"; mensagem do que ela fez com "Desfazer o preenchimento". Tudo pode ser preenchido à mão; o painel funciona sem a assistente.
- Um lançamento, campos em ordem: Saída/Entrada · Favorecido (dado principal embaixo, "trocar") · Valor · Descrição curta · Projeto (obrigatório para fornecedor, com cliente; sugerido SÓ pela origem: pedido de compra, parcela, série; nunca pelo último lançamento do fornecedor; exceção "Marcar como despesa da empresa", que troca para Área e marca "sem projeto"); para colaborador o campo é "Centro de custo" (projeto ou área, sugerido pela área do colaborador) · Categoria (um campo; digitar filtra, clicar navega; "Criar categoria") · Vencimento e "Já foi pago?" (se sim: data, conta, comprovante) · Pagar pela conta · Forma (Pix mostra a chave com copiar; Boleto pede o PDF e mostra a linha digitável lida; Transferência mostra a conta; sem dado: "Cadastrar dados de pagamento") · Documento (NF, Boleto, Contrato e número) · "Repetir ou parcelar" (repetir todo mês até data, com resumo; parcelar em N, valor total dividido, centavos na última) · "Mais detalhes" (observações, competência).
- Frase de resumo antes de salvar. "Salvar e lançar outro" e "Salvar". Atalhos: Enter salva; Cmd+Enter salva e abre outro; Esc fecha uma camada.
- Erro ao salvar sem projeto: "Escolha o projeto deste fornecedor ou marque como despesa da empresa".
- Vários de uma vez: cabeçalho comum (projeto, tipo, categoria padrão, pagar pela conta, forma), grade por teclado, "Colar da planilha", folha com os colaboradores ativos e a conta de cada um (caixa_base_folha), prévia com incompletos e possíveis duplicados (desmarcados), "Revisar e gravar".
- Transferência: de, para, valor, data, descrição, comprovante; frase de resumo.

## 6. Criar sem sair (peça reutilizável do sistema)
Digitar o que não existe mostra "Você quis dizer…?" e depois "Cadastrar «nome»"; abre painel empilhado com trilha ("Lançar › Novo projeto › Novo cliente") e "Voltar"; ao salvar volta ao ponto de origem com o item escolhido e toast. Fornecedor (nome, CNPJ ou CPF, dado de pagamento opcional nascendo não confirmado), projeto (nome, tipo, cliente com criar sem sair dentro), cliente (nome, CPF ou CNPJ, telefone), categoria (nome, dentro de; nasce aguardando aprovação).

## 7. Janelas
- Dar baixa (simples; parcial com "Fica R$ X em aberto para [data]" e "Mudar a data"; em lote com pendências no topo e confirmação de conta para direção) e Receber.
- Cancelar (motivo obrigatório; "não é apagado") e Desfazer baixa (motivo; regra do restante parcial; toast com "Desfazer").
- Aprovações (tela própria, direção): contas bancárias a confirmar (Recusar com motivo, Confirmar conta), categorias novas (Mesclar em…, Aprovar), colaboradores sem área (escolher área, Salvar).
- Filtros (painel: pagar pela, projeto ou área, categoria, forma, situação, período, só a revisar, sem comprovante) e chips; menu "···".

## 8. Celular (390)
Lançar em tela cheia em 4 passos (Quem e quanto, Para quê, Como pagar, Confira e lance) com Lançar sempre disponível; filas em cartões; linha aberta com Copiar e Dar baixa (toque de 44 px).

## 9. Estados
Primeiro uso (Lançar, Importar planilha), nada vencido, carregando (skeleton só na primeira carga), erro com "Tentar novamente", sem permissão ("O Caixa é da administração e da direção"), sem resultado nos filtros ("Limpar filtros").
