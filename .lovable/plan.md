# Caixa V2 · peças reutilizáveis

## Reaproveita
- ui: sheet (base do painel), command e popover (busca), breadcrumb (trilha), tooltip, badge, collapsible, skeleton, sonner, list-states.
- primitives Chip e SurfaceCard; blocks CatalogoPicker (padrão de busca no servidor com espera) e FichaHeader.
- caixa-format: brl, dataBR, hojeSP, relativoVencimento, diasAte.
- CaixaLinhaItem: a célula de vencimento e o Copiar saem dele como peças, e ele passa a usá-las sem mudar o visual atual.
- CaixaLinhaDetalhe: vira casca sobre a nova Linha aberta, mantendo o mesmo comportamento no Caixa.
- Serviços já prontos: caixa_copiar_pagamento, caixa_confirmar_dado, funções de criar com parecidos da Etapa 1.
- DesignSystem.tsx já existe (333 linhas): ganha uma seção "Caixa · peças".

## Cria (src/components/blocks, genéricos; caixa só o que é do Caixa)
1. PainelEmpilhado (blocks/painel-empilhado.tsx): provedor com pilha de camadas, Sheet à direita sem véu (modal false), trilha clicável, Voltar, Esc fecha uma camada, foco devolvido, onEscolher devolve o item e dispara toast.
2. BuscaComCriar (blocks/busca-com-criar.tsx): Command com espera de 250 ms, até 8 itens, função de busca injetada; vazio mostra "Você quis dizer…?" e depois "Cadastrar «nome»", que empilha o formulário. Variante de grupos navegáveis para categoria, com selo "aguardando aprovação". Adaptadores finos: favorecido, projeto (com cliente), cliente, categoria.
3. CampoAssistente (blocks/campo-assistente.tsx) e MarcaSugerido (primitives/marca-sugerido.tsx): campo, anexo de foto, PDF e áudio, mensagem do preenchimento, "Desfazer o preenchimento". Contrato tipado PreenchimentoAssistente: lista de campos com valor, origem e confiança; sem IA nesta etapa.
4. PrazoCelula (caixa/prazo-celula.tsx): carmim vencido com ícone, terracota com contorno hoje, "em X dias"; cor sempre com texto.
5. CopiarPagamento (caixa/copiar-pagamento.tsx): estados Pix, Conta, Boleto, Aguardando confirmação (direção vê Confirmar conta), Cadastrar dados, Ler boleto; variante Copiar cobrança. Dado só buscado no clique. Toasts da spec.
6. LinhaAberta (caixa/linha-aberta.tsx) com seções campos, pagamento e documentos, de onde veio (link), histórico com "ver tudo"; FraseResumo (caixa/frase-resumo.tsx) derivada dos campos, números em Inter.
7. Dados fictícios só em src/pages/design-system/caixa-demo.ts, nunca importados pelo app.

## Ordem
4 e 5 (extrair do CaixaLinhaItem) · 6 · 1 · 2 · 3 · vitrine no /design-system · lint dos arquivos, build, teste de FraseResumo e estados do Copiar.

## Dúvidas
- Painel sem véu: em celular vira tela cheia (spec seção 8). Confirma?
- Categoria criada pela busca grava de verdade na vitrine? Proponho que no /design-system nada grave (só simula).
- "Desfazer o preenchimento" desfaz só o que a assistente pôs, preservando o que a pessoa já corrigiu à mão?
- /design-system é visível para todos os papéis hoje; manter assim com dados fictícios?
