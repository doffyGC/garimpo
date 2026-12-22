# Stack TypeScript (TS)

**Tipo:** stack
**Versão do núcleo compatível:** 0.2 ou superior
**Configurações de referência:** arquivos `*.referencia.*` deste módulo

Vale para TypeScript e JavaScript em Node (NestJS, Express) e no navegador (React). Regras de
framework ficam nos perfis: NestJS e Express no perfil de API; React no perfil de frontend.

## Ferramentas por medida

| Medida (núcleo) | Ferramenta | Comando |
|---|---|---|
| Checagem de tipos | TypeScript 6.0 (`strict`) | `npx tsc --noEmit` |
| Lint, limiares, segurança | ESLint + typescript-eslint (*strict-type-checked*), sonarjs, security, import-x, eslint-comments | `npx eslint .` |
| Formatação | Prettier | `npx prettier --check .` |
| Testes unitários | Vitest 4 | `npx vitest run` |
| Cenários Gherkin | quickpickle (cada cenário vira um teste do Vitest) | `npx vitest run` |
| Testes de propriedade | fast-check | `npx vitest run` |
| Cobertura de ramos (código alterado) | cobertura v8 do Vitest + diff-cover | `npx vitest run --coverage && uvx diff-cover coverage/cobertura-coverage.xml --compare-branch=origin/main --fail-under=80` |
| Mutação (código alterado) | Stryker | `node .agents/scripts/mutacao-alterados.mjs` |
| Duplicação | jscpd 4 | `npx jscpd src` |
| Auditoria de dependências | npm audit | `npm audit --audit-level=moderate` |
| Segredos | gitleaks | `gitleaks detect` (pre-commit e CI) |

**Instalação (npm 11 ou superior):**

```bash
npm install -D typescript@~6.0 @types/node eslint @eslint/js typescript-eslint \
  eslint-plugin-sonarjs eslint-plugin-security eslint-plugin-import-x \
  eslint-import-resolver-typescript @eslint-community/eslint-plugin-eslint-comments \
  prettier eslint-config-prettier vitest@^4.1 @vitest/coverage-v8@^4.1 quickpickle \
  fast-check @stryker-mutator/core @stryker-mutator/vitest-runner jscpd@^4
```

**Projetos com pnpm:** os mesmos pacotes com `pnpm add -D`; comandos com `pnpm exec` no lugar
de `npx`; auditoria com `pnpm audit`. Ver TS-13.

## Versões fixadas e por quê

Estas restrições foram encontradas ao validar o módulo. Revise-as a cada atualização do
template; elas existem por incompatibilidades, não por preferência.

| Pacote | Versão | Motivo |
|---|---|---|
| `vitest`, `@vitest/coverage-v8` | 4.x | Com o Vitest 5, o Stryker 10 não consegue ativar mutantes: reporta 0% e todos "sobreviventes", **sem erro** |
| `typescript` | 6.0.x | O TypeScript 7 (compilador nativo) não tem a API JavaScript usada pelo Stryker e pelo typescript-eslint (que aceita até < 6.1) |
| `jscpd` | 4.x | O jscpd 5.4 não analisa nenhum arquivo, e só emite um aviso |
| npm | 11+ | O npm 10 trava ao resolver as dependências opcionais do Vitest 4 |

**Regra:** se o score de mutação vier 0% com a suíte passando, trate como falha da ferramenta,
não dos testes. Pare e relate (FLX-11).

## Configuração do Stryker e dos cenários

Duas armadilhas encontradas na validação, já resolvidas nas configurações de referência:

- **`"vitest": { "related": false }` no Stryker.** Com o padrão (`true`), o Stryker só roda os
  arquivos de teste que importam diretamente o código mutado. Os arquivos `.feature` não
  importam nada (quem importa são os passos), então os cenários Gherkin nunca rodavam contra os
  mutantes e não matavam nenhum.
- **quickpickle em vez de vitest-cucumber.** O vitest-cucumber transforma cada passo (Dado,
  Quando, Então) num teste separado. O Stryker executa só os testes que cobrem o mutante, ou
  seja, só o passo "Quando", sem o "Então" que tem a asserção: nenhum cenário mata mutante.
  Também quebra com ordem aleatória. No quickpickle, cada cenário é um único teste.

Os passos ficam em `tests/passos/`, cada arquivo importado por `tests/passos/index.ts`, que é o
`setupFiles` do Vitest.

## Ajustes de limiares

Nenhum. Todos os limiares do núcleo têm regra nativa no ESLint (`complexity`,
`sonarjs/cognitive-complexity`, `max-lines-per-function`, `max-lines`, `max-depth`,
`@typescript-eslint/max-params`). Componentes React com JSX podem ter ajuste no perfil de
frontend.

## Regras específicas

### Assincronia e event loop

- **[TS-01] NUNCA** deixe promessa solta: toda promessa é aguardada, retornada ou tratada com
  `.catch`. **NUNCA** passe função `async` onde se espera uma síncrona (callback de `forEach`,
  handlers que ignoram o retorno).
  Por quê: a operação falha e ninguém fica sabendo.
  Verificado por: ESLint (`no-floating-promises`, `no-misused-promises`).

- **[TS-02] NUNCA** bloqueie o event loop em código de servidor: nada de funções `*Sync` de
  `fs`, `crypto` ou `child_process`, nem processamento pesado de CPU na thread principal (use
  `worker_threads`). Para esperar entre retentativas, use `await setTimeout(ms)` de
  `node:timers/promises` (ver ROB-08).
  Por quê: uma chamada bloqueante para de atender todas as requisições.
  Verificado por: ESLint (`no-restricted-syntax`) + revisão.

### Modelagem

- **[TS-03] PREFIRA** uniões discriminadas (um campo `tipo` que diferencia cada caso) para
  modelar estados, com `switch` exaustivo.
  Por quê: ao surgir um estado novo, o compilador aponta todo lugar que não o trata.
  Verificado por: ESLint (`switch-exhaustiveness-check`).

- **[TS-04] PREFIRA** uniões de literais ou objetos `as const` a `enum`.
  Por quê: enums numéricos aceitam qualquer número e geram código extra em tempo de execução.
  Verificado por: ESLint (`no-restricted-syntax`).

### Erros e módulos

- **[TS-05] SEMPRE** trate o erro do `catch` como `unknown` e estreite com `instanceof` antes de
  usar. **NUNCA** `catch (erro: any)`.
  Por quê: em JavaScript qualquer valor pode ser lançado, não só `Error`.
  Verificado por: TypeScript (`useUnknownInCatchVariables`) + ESLint.

- **[TS-06] NUNCA** importe pacote que não está no `package.json` (dependência fantasma) nem
  crie import circular.
  Por quê: a dependência fantasma funciona até a dependência intermediária mudar; o ciclo gera
  `undefined` em tempo de carregamento.
  Verificado por: ESLint (`import-x/no-extraneous-dependencies`, `import-x/no-cycle`).

- **[TS-07] SEMPRE** siga o sistema de módulos do projeto (ESM ou CommonJS) e **NUNCA** misture
  `import` com `require`.
  Por quê: o erro só aparece em tempo de execução.
  Verificado por: ESLint (`no-require-imports`) + revisão.

- **[TS-08] SEMPRE** valide as variáveis de ambiente na inicialização, num único módulo de
  configuração (Zod, ou `@nestjs/config` com validação). **NUNCA** leia `process.env`
  espalhado pelo código.
  Por quê: falha cedo quando falta configuração, e um só lugar para testar.
  Verificado por: ESLint (`no-restricted-properties`, liberado só no módulo de configuração).

- **[TS-09] SEMPRE** use `===`. **NUNCA** `==`.
  Por quê: a coerção de tipos do `==` gera resultados não óbvios.
  Verificado por: ESLint (`eqeqeq`).

### Tipagem

- **[TS-10] SEMPRE** mantenha `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` e
  `noFallthroughCasesInSwitch` ligados. Em projeto antigo, ligue as opções uma de cada vez;
  opção ligada **NUNCA** volta a ser desligada.
  Por quê: tipagem gradual sem regressão (catraca).
  Verificado por: TypeScript + permissão `ask` no `tsconfig.json`.

- **[TS-11] NUNCA** use `any`, asserção de não nulo (`!`) ou asserção `as` para converter tipos
  sem validação, exceto com justificativa na linha. São tratados como supressão (MAN-15).
  `as` só para estreitar um valor já validado; **NUNCA** `as unknown as X`.
  Por quê: os três desligam a checagem em silêncio.
  Verificado por: ESLint (`no-explicit-any`, `no-unsafe-*`, `no-non-null-assertion`) + revisão.

- **[TS-12] NUNCA** use `@ts-ignore` ou `@ts-nocheck`. `@ts-expect-error` só com descrição;
  `eslint-disable` só com regra específica e descrição.
  Por quê: `@ts-expect-error` quebra quando o erro some, então não fica esquecido.
  Verificado por: ESLint (`ban-ts-comment`, `eslint-comments/require-description`).

- **[TS-14] SEMPRE** valide entrada externa na fronteira com Zod em projetos novos, derivando o
  tipo do esquema. Em projeto que já usa `class-validator` (NestJS), siga o projeto.
  Por quê: aplica a ROB-06 sem que o tipo e a validação possam divergir.
  Verificado por: revisão.

### Ambiente

- **[TS-13] SEMPRE** use npm em projetos novos, com o lockfile commitado e `npm ci` no CI. Em
  projeto existente, use o gerenciador que ele já usa (npm, pnpm, yarn) e **NUNCA** migre por
  conta própria.
  Por quê: consistência com o projeto (MAN-01) e builds reprodutíveis.
  Verificado por: revisão.

## Exemplos certo/errado

**TS-01 — promessa solta**

```typescript
// Errado: se falhar, ninguém fica sabendo
salvarPedido(pedido);
pedidos.forEach(async (p) => await enviar(p));

// Certo
await salvarPedido(pedido);
await Promise.all(pedidos.map((p) => enviar(p)));
```

**ROB-08 + TS-02 — retentativa sem bloquear e sem cobrar duas vezes**

```typescript
import { setTimeout as esperar } from 'node:timers/promises';

async function cobrar(pagamento: Pagamento, tentativa = 1): Promise<Cobranca> {
  try {
    // A mesma chave em todas as tentativas: o gateway processa uma vez só.
    return await gateway.cobrar(pagamento, { chaveIdempotencia: pagamento.id });
  } catch (erro: unknown) {
    if (!(erro instanceof ErroTransitorio) || tentativa >= MAX_TENTATIVAS) throw erro;
    await esperar(atrasoComJitter(tentativa)); // backoff exponencial com jitter
    return cobrar(pagamento, tentativa + 1);
  }
}
```

**ROB-01 — erro engolido**

```typescript
// Errado
try { await processar(pedido); } catch {}
promessa.catch(() => {});

// Certo
try {
  await processar(pedido);
} catch (erro: unknown) {
  logger.error({ erro, pedidoId: pedido.id }, 'Falha ao processar pedido');
  throw erro;
}
```

**ROB-12 — dinheiro em ponto flutuante**

```typescript
// Errado: 0.1 + 0.2 === 0.30000000000000004
const total = preco * 0.9;

// Certo: inteiros em centavos, com arredondamento explícito
const FATOR_DESCONTO_PERCENTUAL = 90;
const totalEmCentavos = Math.round((precoEmCentavos * FATOR_DESCONTO_PERCENTUAL) / 100);
```

**TS-11 — atalhos que desligam a checagem**

```typescript
// Errado
const usuario = resposta.data as Usuario;
const nome = usuarios[0]!.nome;

// Certo
const usuario = esquemaUsuario.parse(resposta.data);
const primeiro = usuarios[0];
if (primeiro === undefined) throw new ErroListaVazia();
```

**SEG-04 — injeção em shell e SQL**

```typescript
// Errado
exec(`convert ${nomeArquivo} saida.png`);
await db.query(`SELECT * FROM usuarios WHERE email = '${email}'`);

// Certo
await execFile('convert', [nomeArquivo, 'saida.png']);
await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
```

**TST-14 — mock no lugar errado**

```typescript
// Errado: mocka módulo do próprio projeto
vi.mock('../src/frete.js', () => ({ calcularFrete: () => 10 }));

// Certo: dublê só na fronteira externa
const servico = new ServicoFrete(new ClienteCorreiosFalso({ prazoDias: 3 }));
```

## Caminhos protegidos adicionais

Acrescentar ao `ask` do `.claude/settings.json`:

```json
"Edit(./package.json)",
"Edit(./package-lock.json)",
"Edit(./pnpm-lock.yaml)",
"Edit(./tsconfig*.json)",
"Edit(./eslint.config.*)",
"Edit(./vitest.config.*)",
"Edit(./stryker.config.*)",
"Edit(./.jscpd.json)",
"Edit(./.prettierrc*)"
```

## Isenções sugeridas

O gerador propõe com `CONFIRMAR`:

- Código gerado (clientes OpenAPI, tipos gerados por GraphQL ou Prisma): fora de todas as métricas.
- Arquivos de configuração (`*.config.ts`): fora de cobertura e mutação.
- Migrações geradas por ORM: fora de complexidade e cobertura.
