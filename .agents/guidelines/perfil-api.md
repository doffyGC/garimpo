# Perfil API (API)

**Tipo:** perfil
**Stacks:** Python (FastAPI), TypeScript (NestJS, Express), Java (Spring Boot)
**Versão do núcleo compatível:** 0.5 ou superior

Riscos que o perfil cobre: quebra silenciosa de contrato, persistência testada contra um banco
falso, autorização por recurso, respostas de erro inconsistentes e endpoints sem limites.

## Ferramentas por stack

| Medida | Python | TypeScript | Java |
|---|---|---|---|
| Contrato OpenAPI (code-first) | gerado pelo FastAPI (`app.openapi()`) | `@nestjs/swagger` | springdoc-openapi |
| Quebra de compatibilidade | oasdiff | oasdiff | oasdiff |
| Testes HTTP | `httpx` / `TestClient` | supertest | MockMvc ou `WebTestClient` |
| Banco real nos testes | testcontainers-python | testcontainers (Node) | Testcontainers + `@ServiceConnection` |
| Serviços de terceiros simulados | respx | msw | WireMock |
| Erros (Problem Details) | exception handlers | exception filters | `ProblemDetail` + `@ControllerAdvice` |
| Limite de taxa | slowapi | `@nestjs/throttler` | Bucket4j |

Comando de quebra de compatibilidade no CI:
`oasdiff breaking origem/openapi.json openapi.json --fail-on ERR`, com a versão da branch
principal como origem.

## Contrato

- **[API-01] SEMPRE** exporte o OpenAPI gerado para `openapi.json` na raiz e commite junto com a
  mudança. Um teste verifica que o arquivo commitado é idêntico ao gerado pelo código.
  Por quê: toda mudança de contrato aparece no diff do PR.
  Verificado por: teste de sincronia + CI.

- **[API-02] NUNCA** introduza mudança incompatível no contrato sem aprovação. Quebra detectada
  pelo oasdiff é gatilho de desvio; se aprovada, exige versão nova das rotas afetadas e
  `BREAKING CHANGE` no commit.
  Por quê: os testes do backend passam, e quem quebra é o cliente.
  Verificado por: oasdiff no CI.

- **[API-03] SEMPRE** declare esquemas de entrada e saída explícitos em toda rota, com exemplos
  e todas as respostas de erro documentadas.
  Por quê: rota que retorna "qualquer coisa" não tem contrato.
  Verificado por: revisão do `openapi.json`.

- **[API-04]** Contract-first (OpenAPI escrito antes do código) só quando a API é consumida por
  terceiros e o contrato é negociado antes; o projeto declara isso nas suas convenções.

## Testes

- **[API-05] SEMPRE** teste a lógica e os cenários Gherkin na camada de serviço, com um
  repositório em memória que implementa a mesma interface do repositório real.
  Por quê: rápidos o bastante para a mutação; o banco é fronteira externa (TST-14).
  Verificado por: revisão.

- **[API-06] SEMPRE** teste repositórios e a camada HTTP com o mesmo banco da produção, via
  Testcontainers. Esses testes são marcados como `integracao`, ficam fora da mutação e fazem
  parte do "pronto por entrega".
  Por quê: só o banco real revela diferenças de tipos, *constraints* e transações.
  Verificado por: CI.

- **[API-07] NUNCA** use H2, SQLite ou banco em memória do ORM como substituto do banco de
  produção.
  Por quê: o teste passa e a produção quebra.
  Verificado por: revisão.

- **[API-08] SEMPRE** cubra todo endpoint com pelo menos um teste HTTP de integração para cada
  caso: sucesso, entrada inválida (400/422), sem autenticação (401), **sem permissão sobre o
  recurso (403)** e recurso inexistente (404).
  Por quê: o 403 é o teste da SEG-08, a falha de segurança mais comum em APIs.
  Verificado por: revisão.

- **[API-09] NUNCA** chame serviços de terceiros reais nos testes; use servidor falso na camada
  de rede.
  Por quê: testes determinísticos (TST-13) e sem efeitos reais, como cobranças.
  Verificado por: revisão.

## Comportamento padrão

- **[API-10] SEMPRE** responda erros no formato Problem Details (RFC 9457,
  `application/problem+json`), gerado por um tratador centralizado. **NUNCA** monte JSON de erro
  em cada rota nem exponha detalhes internos (SEG-12).
  Por quê: clientes tratam todos os erros do mesmo jeito.
  Verificado por: testes HTTP + revisão.

- **[API-11] SEMPRE** pagine listagens, com tamanho máximo de página (padrão: 100). Para
  volumes grandes ou dados voláteis, pagine por cursor.
  Por quê: endpoint que devolve "tudo" cai quando a tabela cresce.
  Verificado por: testes + revisão.

- **[API-12] SEMPRE** defina tamanho máximo de corpo, timeout no servidor e limite de taxa,
  ao menos em login, recuperação de senha e endpoints que disparam e-mail ou cobrança.
  Por quê: protege contra abuso e força bruta.
  Verificado por: revisão.

- **[API-13] SEMPRE** aceite o cabeçalho `Idempotency-Key` em `POST` que cobra, envia ou cria
  recurso externo, devolvendo a mesma resposta para a mesma chave.
  Por quê: o cliente pode retentar com segurança (ver ROB-08 e ROB-09).
  Verificado por: testes.

- **[API-14] SEMPRE** versione na URL (`/v1/...`). Mudança incompatível aprovada gera `/v2`
  nas rotas afetadas, mantendo a anterior até os clientes migrarem.
  Por quê: o esquema mais visível e o mais difícil de esquecer.
  Verificado por: oasdiff + revisão.

- **[API-15] NUNCA** gere N+1 consultas (uma consulta por item de uma lista). Use junção,
  carregamento em lote ou `IN`.
  Por quê: a causa mais comum de lentidão em APIs.
  Verificado por: revisão + testes de integração.

Requisitos de latência, quando existirem, ficam na seção do projeto do `AGENTS.md`; o perfil
não define números genéricos.

## Caminhos protegidos adicionais

```json
"Edit(./openapi.json)"
```

O `openapi.json` é gerado, mas protegido: ele só muda junto com a mudança de código que o
justifica, e o agente pede antes.

## Isenções sugeridas

- Clientes gerados a partir do OpenAPI: fora de todas as métricas.
