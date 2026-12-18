# Garimpo

Monitoramento de licitações públicas. O Garimpo acompanha o
[PNCP](https://pncp.gov.br) (Portal Nacional de Contratações Públicas) e avisa,
na própria interface e por e-mail, quando aparece uma licitação que interessa à
sua empresa.

Cada empresa configura vários **garimpos** (pesquisas salvas), um para cada
produto ou serviço que fornece. Cada garimpo tem palavras-chave, órgãos, UFs,
modalidades, faixa de valor, número mínimo de itens e frequência de busca.

> Status: em desenvolvimento, ainda sem versão utilizável. O roteiro está em [PLANO.md](PLANO.md).

## Como funciona

A API de consulta do PNCP é pública, mas **não tem busca por palavra-chave**. Por
isso o Garimpo não consulta o PNCP a cada pesquisa:

1. Um job sincroniza as contratações com propostas abertas para o banco local.
2. Cada garimpo é avaliado contra esse banco, com full-text em português.
3. Só o que é novo para cada garimpo vira notificação.
4. Se o PNCP ficar instável, a interface e os e-mails avisam.

Os detalhes da API estão em [docs/pncp-api.md](docs/pncp-api.md).

## Stack

| Parte | Tecnologia |
|---|---|
| API | NestJS 12 (ESM), TypeScript |
| Banco | PostgreSQL 17 + Drizzle ORM |
| Front | React 19 + Vite |
| Testes | Vitest (unitários e e2e) |
| Monorepo | npm workspaces (`apps/api`, `apps/web`) |

## Rodando localmente

Requisitos: Node 22+ e Docker.

```bash
cp .env.example .env
npx npm@11 install                 # o npm 10 tem um bug com workspaces
npm run db:up                      # Postgres na porta 5433
npm run db:migrate -w @garimpo/api
npm run sync -w @garimpo/api       # primeira carga do PNCP (alguns minutos)
npm run dev:api                    # http://localhost:3000/api/health
npm run dev:web                    # http://localhost:5180 (faz proxy de /api para a 3000)
```

Depois, crie uma conta em http://localhost:5180/cadastro. A API sincroniza o PNCP
sozinha a cada `SYNC_INTERVALO_MIN` minutos; para testar com menos dados, use
`SYNC_MAX_PAGINAS=10`.

Testes e verificações:

```bash
npm test
npm run test:e2e -w @garimpo/api   # precisa do Postgres com as migrações
npm run lint
npm run build
```

## Origem

O Garimpo nasceu como projeto de imersão do **Programa de Residência em TIC
(Unipampa, turma 16)**, a partir de uma proposta da Sendas Licitações. O
protótipo original da equipe está em
[doffyGC/residencia-tic](https://github.com/doffyGC/residencia-tic) (back-end) e
[luciegrillo/res-tic](https://github.com/luciegrillo/res-tic) (front-end, de Lucie
Grillo). Também participou da equipe Luan Evander.
