# Robustez (ROB)

Código robusto falha de forma previsível, visível e recuperável. O pior defeito é o silencioso:
o sistema segue rodando com dados errados e ninguém percebe.

## Erros

- **[ROB-01] NUNCA** engula exceções (`except: pass`, `catch {}` vazio, `catch` que só loga e
  segue como se nada tivesse acontecido).
  Por quê: falha silenciosa transforma um erro fácil de achar em dado corrompido.
  Verificado por: linter (quando houver regra) + revisão.

- **[ROB-02] SEMPRE** capture exceções específicas. Captura genérica (`Exception`, `Throwable`,
  `catch (e)`) só na borda mais externa (handler de requisição, ponto de entrada), para
  registrar e responder.
  Por quê: captura genérica esconde erros que deveriam derrubar a operação.
  Verificado por: linter + revisão.

- **[ROB-03] SEMPRE** falhe cedo e com mensagem útil: o que deu errado, onde e com qual valor
  (sem dados sensíveis).
  Por quê: erro detectado na origem é barato; o mesmo erro três camadas depois é caro.
  Verificado por: revisão.

- **[ROB-04] SEMPRE** diferencie erros esperados de negócio (cupom expirado, saldo
  insuficiente) de erros inesperados (falha de banco, bug), no tipo e no tratamento.
  Por quê: erro de negócio é resposta ao usuário; erro inesperado é alerta para o time.
  Verificado por: revisão.

- **[ROB-05] PREFIRA** os mecanismos da linguagem para ausência e erro (Optional, Result,
  exceções tipadas) a retornar `null`/`None` ou códigos mágicos.
  Por quê: `None` como sinal de erro se propaga até explodir longe da causa.
  Verificado por: checagem de tipos + revisão.

## Entradas e fronteiras

- **[ROB-06] SEMPRE** valide entradas nas fronteiras do sistema (API, CLI, arquivos, filas,
  variáveis de ambiente) e converta para tipos do domínio. Dentro do sistema, confie nos tipos.
  Por quê: validar uma vez na borda é mais seguro e mais limpo que validar em todo lugar.
  Verificado por: testes de fronteira + revisão.

## Recursos e chamadas externas

- **[ROB-07] SEMPRE** libere recursos de forma garantida (`with`, try-with-resources,
  `finally`, `using`).
  Por quê: arquivos e conexões vazados derrubam o sistema sob carga.
  Verificado por: linter + revisão.

- **[ROB-08] SEMPRE** defina timeout explícito em chamadas externas. Retentativas seguem
  quatro condições: backoff exponencial **com jitter** (espera com componente aleatório) e
  limite de tentativas; apenas erros transitórios (timeout, 5xx, 429), **nunca** erros
  definitivos (4xx de validação, cartão recusado); respeito ao cabeçalho `Retry-After` quando
  enviado; e operações com efeito externo (cobrança, envio de e-mail, criação de recurso) só
  são retentadas com **chave de idempotência** enviada em todas as tentativas.
  Por quê: sem timeout, um serviço lento trava o seu; retry sem critério sobrecarrega o serviço
  que já está caindo e, num timeout, pode repetir uma cobrança que já tinha sido feita.
  Verificado por: revisão.

- **[ROB-09] SEMPRE** torne idempotentes as operações que podem ser repetidas (webhooks,
  mensagens de fila, reenvio de formulário).
  Por quê: em sistemas reais, entrega duplicada acontece.
  Verificado por: testes + revisão.

## Valores numéricos

- **[ROB-12] NUNCA** use ponto flutuante binário (`float`, `double`, `number` com casas
  decimais) para dinheiro ou outras quantidades que exigem exatidão decimal. Use o tipo decimal
  da linguagem ou inteiros na menor unidade (centavos), com arredondamento explícito.
  Por quê: `0.1 + 0.2` não é `0.3` em binário; os centavos somem ou aparecem em somas e
  descontos.
  Verificado por: revisão + testes com valores decimais.

## Estado e concorrência

- **[ROB-10] PREFIRA** dados imutáveis. Estado compartilhado entre threads, requisições ou
  tarefas assíncronas precisa de proteção explícita.
  Por quê: bugs de concorrência são intermitentes e quase impossíveis de reproduzir.
  Verificado por: revisão.

## Logs

- **[ROB-11] SEMPRE** use o mecanismo de log do projeto com nível adequado e contexto
  suficiente para diagnosticar. **NUNCA** use `print`/`console.log` como log em código de
  produção, e **NUNCA** registre segredos ou dados pessoais.
  Por quê: log é a única janela para o que aconteceu em produção.
  Verificado por: linter + revisão.
