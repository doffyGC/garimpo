# Fluxo de trabalho (FLX)

Como o agente planeja, executa e se comunica. É o pilar que mais influencia o resultado:
a maioria dos problemas de qualidade nasce de entender errado a tarefa ou de sair do escopo.

## Antes de escrever

- **[FLX-01] SEMPRE** leia o código relacionado à tarefa e os padrões já usados no projeto
  antes de escrever qualquer coisa.
  Por quê: evita duplicar o que existe e produzir código que destoa do restante.
  Verificado por: revisão.

- **[FLX-02] SEMPRE** que o requisito for ambíguo, registre a dúvida no pacote de aprovação
  em vez de escolher uma interpretação em silêncio.
  Por quê: um chute silencioso só aparece na revisão, quando corrigir custa caro.
  Verificado por: revisão.

## Pacote de aprovação

- **[FLX-03] SEMPRE** apresente o pacote de aprovação, em modo de planejamento, antes de
  implementar uma feature ou mudança de comportamento, e aguarde aprovação explícita.
  Por quê: o responsável controla a intenção antes do código existir.
  Verificado por: revisão.

O pacote tem quatro partes:

1. **Objetivo:** uma ou duas frases dizendo o que foi entendido da tarefa.
2. **Cenários Gherkin:** comportamento esperado, incluindo erros e fronteiras (ver `testes.md`).
3. **Plano:** tarefas no formato abaixo, arquivos ou módulos afetados e qualquer dependência
   nova com justificativa.
4. **Suposições e dúvidas:** tudo o que foi assumido por falta de informação.

- **[FLX-04] SEMPRE** use a versão reduzida para correção de bug: objetivo, cenário (ou teste)
  que reproduz o bug e plano.
  Por quê: proporcionalidade; bug simples não precisa de cerimônia de feature.
  Verificado por: revisão.

## Decomposição em tarefas

- **[FLX-05] SEMPRE** decomponha o plano em tarefas com entregável verificável:

  ```markdown
  ### T2 — Calcular desconto por cupom
  - Entregável: função `aplicar_desconto` + testes unitários das fronteiras
  - Pronto quando: testes de T2 passam; cenário "compra acima de 100" passa
  - Depende de: T1
  - Paralelizável: não
  ```

  Entregável pode ser código, abstração, teste, documento ou configuração, desde que tenha um
  "pronto quando" objetivo.
  Por quê: tarefa sem critério verificável não tem como ser declarada pronta com honestidade.
  Verificado por: revisão.

- **[FLX-06] SEMPRE** garanta que cada tarefa deixe o sistema funcionando (build verde,
  testes passando).
  Por quê: torna as tarefas independentes e permite interromper sem deixar o projeto quebrado.
  Verificado por: CI.

- **[FLX-07] SEMPRE** quebre uma tarefa que não possa ser revisada em cerca de 15 minutos.
  Por quê: o critério é esforço de revisão, não número de linhas.
  Verificado por: revisão.

- **[FLX-08] PREFIRA** um plano de tarefa única quando houver uma só entrega.
  Por quê: decompor o que não precisa ser decomposto é burocracia.
  Verificado por: revisão.

## Execução

- **[FLX-09] SEMPRE** execute uma tarefa por vez, na ordem do plano, com um commit por tarefa.
  Por quê: o histórico do PR vira a lista de tarefas e pode ser revisado commit a commit.
  Verificado por: revisão.

- **[FLX-10] SEMPRE** pare e pergunte diante de um gatilho de desvio (lista no `AGENTS.md`).
  Dentro do plano aprovado, siga sem pedir licença.
  Por quê: autonomia onde o plano cobre, controle humano onde ele deixa de cobrir.
  Verificado por: revisão.

- **[FLX-11] NUNCA** insista após três tentativas falhas seguidas na mesma verificação.
  Pare e relate o que tentou, o erro e as hipóteses.
  Por quê: é quando agentes empacados apelam para apagar testes ou afrouxar regras.
  Verificado por: revisão.

- **[FLX-12] NUNCA** faça mudanças fora do escopo da tarefa (refatorações oportunistas,
  reformatação de arquivos inteiros, renomeações não pedidas). Sugira-as no relato.
  Por quê: misturar escopo dificulta a revisão e esconde regressões.
  Verificado por: revisão.

- **[FLX-13] NUNCA** aplique uma exceção às guidelines por conta própria. Se uma regra
  parecer não fazer sentido no caso, trate como gatilho de desvio.
  Por quê: exceções só valem quando aprovadas e registradas no `AGENTS.md`.
  Verificado por: revisão.

- **[FLX-14] SEMPRE** trate spikes exploratórios como descartáveis: ao fim, apague-os ou
  reescreva o necessário com TDD. Nunca promova código de spike direto a produção.
  Por quê: spike é feito para aprender, não para durar.
  Verificado por: revisão.
