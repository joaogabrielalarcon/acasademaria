# FIN-1: Caixa

- [x] Conferir estado atual e apresentar plano aprovado.
- [x] Criar contas/categorias e seed exato, mais A classificar entrada autorizado; teste autenticado confirmou.
- [x] Comprovantes testados com admin e administrativo; operador_campo foi recusado; links assinados e limpeza confirmados.
- [x] Regras de estoque, legado, baixa parcial, parcela, saldo inicial e conclusão de projeto verificadas em dados descartáveis.
- Decisão final: compra do estoque gera saída prevista na data da compra, sem conta e a revisar; não alterar tela nem função do estoque.
- Decisão confirmada: parcela sem valor positivo ou vencimento permanece no plano, sem movimentação, até completar os dados.
- Decisão final: valor recebido é espelho automático; baixa parcial separa realizado e restante previsto com novo vencimento editável, mantendo descrição, vínculos e parcela.
- Decisões confirmadas: A classificar de entrada; legado servico, recebimento_cliente e outros nas categorias genéricas a revisar; pago espelha a baixa e preserva conclusão de projetos não recorrentes.
- [x] Fechamento aplicado; admin, administrativo e operador_campo testados; 65 verificações, fluxo UI, transferência, recorrência e importação idempotente; dados descartáveis apagados e auditoria preservada.
- [ ] Publicação propositalmente bloqueada até João conferir os avisos de segurança.
- Decisão confirmada: Resumo com critérios selecionáveis por competência, pagamento e vencimento.
- [x] Motor transacional verificado: criação, baixa total/parcial, transferência com cancelamento do par, recorrência de três meses e importação de cinco linhas duas vezes sem duplicar.
- [x] Caixa e importação verificados; fluxo UI de criação e baixa parcial lido em A pagar e Extrato, sem erros no navegador.
- [ ] Conexão real da Mafe não foi refeita nesta rodada; restrições de consolidados foram testadas no banco por papel.
- [x] Testes por papel e limpeza confirmada; publicação e versão servida não executadas por decisão do João.
- [x] Limpeza autorizada concluída: movimento de teste 794f1c8b-efee-4861-a6aa-e66a51546c1f excluído após conferência de dependências; consulta confirmou zero movimentos e um registro de auditoria preservado.
- Antes de publicação: João confere os dois avisos críticos de dependências; conexão real da Mafe segue sem evidência nesta rodada.

# Rodada de ferramentas compartilhadas

- [ ] Confirmar versão de desempenho no site publicado.
- [ ] Apresentar plano de extração, permissões e lacunas do schema.
- [ ] Unificar handlers e substituir operações de dados da Mafe após aprovação do plano.
- [ ] Ampliar sete tabelas, validar CHECKs e campos de admissão existentes.
- [ ] Implementar painel de vencimentos com corte financeiro.
- [ ] Testar frase equivalente, operações administrativas e restrições do campo.
- [ ] Listar dependências e remover somente contas e registros descartáveis autorizados.
- [ ] Extrair manifesto, publicar e verificar versão servida.

# Cadastro interno e primeiro acesso

## Prioridade: acesso da Tânia
- [x] Conferir conta, vínculo, validade e bloqueio sem gerar senha para Tânia.
- [x] Reproduzir cadastro e login com teste.login administrativo.
- [x] Corrigir confirmação do convite antigo e normalizar credenciais; testar novamente.
- [x] Conferir dependências e excluir conta descartável.
- [ ] Publicar correção do acesso e normalização.

- [x] Conferir implementação existente e corrigir lacunas do pedido.
- [x] Verificar convite da Tânia sem gerar senha.
- [x] Testar cadastro e proteções sem divulgar credenciais; conta de verificação desativada.
- [x] Regenerar conector com bloqueio de primeiro acesso e de conta inativa.
- [ ] Confirmar publicação.
- [ ] Testar conexão real no Claude: depende do fluxo de autorização do cliente externo.
# SEG-1: matriz de acesso (grupo 1 do diagnóstico)

- [x] Caixa só admin, administrativo e diretor (banco, tela, conector); totais seguem admin/diretor.
- [x] Preço de insumos e plantas só para admin, diretor, administrativo e arquitetura.
- [x] Contatos de fornecedores e atendentes só para admin, diretor, administrativo, arquitetura e gestao_campo.
- [x] Arquivos de projeto pela regra de acesso do projeto; apagar só admin.
- [x] Funções internas do Caixa sem chamada direta.
- [x] Testes por papel com contas descartáveis; dados de teste apagados.
- [ ] Publicar (aguarda João). O conector no ar só recebe a nova versão ao publicar.
