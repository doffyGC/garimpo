# Testes (TST)

Testes são a especificação executável do sistema. Eles só dão confiança se verificam de fato
o comportamento, e se quem implementa não pode reescrevê-los para passar.

## TDD

- **[TST-01] SEMPRE** siga o ciclo: escreva o teste, rode e confirme que falha **pelo motivo
  certo** (falha de asserção, não erro de import, sintaxe ou digitação), implemente o mínimo
  para passar e refatore com os testes verdes.
  Por quê: ver o teste falhar prova que ele verifica algo; teste escrito depois tende a
  confirmar o que o código já faz, inclusive os bugs.
  Verificado por: relato (TST-02) + revisão.

- **[TST-02] SEMPRE** registre no relato da tarefa a evidência da falha inicial
  (ex.: "`deve_aplicar_desconto_em_100` falhou com `assert 100 == 90` antes da implementação").
  Por quê: dá ao revisor a prova sem que ele precise ler os testes.
  Verificado por: revisão.

- **[TST-03]** Isenções de TDD (o restante do pilar continua valendo):
  layout e aparência de componentes visuais (a lógica deles não é isenta); código de cola e
  configuração sem lógica própria; spikes (ver FLX-14); notebooks.

- **[TST-06] SEMPRE** comece uma correção de bug por um teste que reproduz o bug e falha.
  Por quê: prova que o bug foi entendido e impede que ele volte.
  Verificado por: revisão.

## Integridade dos testes

- **[TST-04] NUNCA** altere asserções, apague ou desative (`skip`, `xfail`, `@Disabled`,
  `.only`, `.skip`) um teste existente sem permissão. Adicionar testes é livre.
  Por quê: mudar o teste para passar esconde regressões. Regra inviolável.
  Verificado por: revisão + hook (v3).

- **[TST-05] NUNCA** altere um cenário `.feature` aprovado sem permissão.
  Por quê: os cenários são a intenção aprovada pelo responsável. Regra inviolável.
  Verificado por: permissão `ask` + revisão.

## O que testar

- **[TST-07] SEMPRE** teste fronteiras, caminhos de erro e entradas inválidas, não só o
  caminho feliz.
  Por quê: é nas fronteiras (`>=` vs `>`, lista vazia, zero, nulo) que a maioria dos bugs vive.
  Verificado por: mutação.

- **[TST-08] NUNCA** use asserções fracas como única verificação de um teste
  (`is not None`, "é verdadeiro", "não lançou exceção"). Afirme valores e efeitos específicos.
  Por quê: asserção fraca passa com quase qualquer implementação.
  Verificado por: mutação.

- **[TST-09] SEMPRE** trate mutante sobrevivente no código alterado como teste faltando.
  Escreva o teste que o mata, ou justifique no relato por que ele é equivalente.
  Por quê: mutação mede se os testes verificam; cobertura só mede se executam.
  Verificado por: ferramenta de mutação (limiar em `limiares.md`).

- **[TST-10] NUNCA** escreva teste só para aumentar cobertura. Cobertura é piso, não meta.
  Por quê: teste sem verificação real infla o número e não protege nada.
  Verificado por: mutação + revisão.

- **[TST-11] PREFIRA** testes de propriedade para invariantes (ex.: "o total com desconto nunca
  é maior que o original", "serializar e desserializar devolve o mesmo objeto").
  Por quê: geram centenas de entradas que um humano não pensaria em escrever.
  Verificado por: revisão.

## Como escrever

- **[TST-12] SEMPRE** teste um comportamento por teste, com nome que descreve o comportamento
  (ex.: `deve_recusar_cupom_expirado`).
  Por quê: quando falha, o nome já diz o que quebrou.
  Verificado por: revisão.

- **[TST-13] SEMPRE** escreva testes determinísticos e isolados: sem dependência de ordem de
  execução, relógio real, rede real ou aleatoriedade sem semente.
  Por quê: teste intermitente ensina todos a ignorar falhas.
  Verificado por: CI (execução em ordem aleatória quando a ferramenta suportar).

- **[TST-14] PREFIRA** testar pela interface pública. **EVITE** mockar código do próprio
  projeto; use dublês apenas nas fronteiras externas (rede, banco, relógio, serviços de terceiros).
  Por quê: testes acoplados à implementação quebram em toda refatoração e não pegam bugs reais.
  Verificado por: revisão.

## Cenários Gherkin

- **[TST-15] SEMPRE** escreva cenários sobre comportamento observável de negócio, em português
  (`# language: pt`), com Dado / Quando / Então, sem detalhes de interface ou implementação
  (nada de "clica no botão azul" ou "chama o método X").
  Por quê: cenários são lidos pelo responsável para aprovar a intenção; precisam ser curtos e
  sobreviver a mudanças de implementação.
  Verificado por: revisão no pacote de aprovação.

- **[TST-16] SEMPRE** inclua cenários de erro e fronteira junto com o caminho feliz.
  Por quê: a aprovação da intenção precisa cobrir o que o sistema faz quando algo dá errado.
  Verificado por: revisão no pacote de aprovação.

- **[TST-17]** Refatorações e correções que não mudam comportamento não geram cenários novos;
  os existentes devem continuar passando sem alteração.
  Por quê: cenários inalterados e verdes são a prova de que o refactor não mudou nada.
