# Garimpo

Monitoramento de licitações do PNCP. Visão geral em `README.md`, roteiro em `PLANO.md`,
comportamento real da API do governo em `docs/pncp-api.md` (leia antes de mexer no cliente PNCP).

- Monorepo com npm workspaces: `apps/api` (NestJS 12, ESM) e `apps/web` (React 19 + Vite).
  A API tem seu próprio `AGENTS.md` com as convenções do Nest 12 (imports relativos com `.js`, Vitest).
- Banco: Postgres via Drizzle. O esquema fica em `apps/api/src/db/schema.ts`. Depois de mudar o esquema,
  rode `npm run db:generate -w @garimpo/api` e faça commit da migração gerada em `apps/api/drizzle/`.
- O Postgres do Docker usa a porta **5433**, porque já existe um Postgres do Windows na 5432 nesta máquina.
- O `npm install` do npm 10 quebra nos workspaces ("Cannot read properties of null (reading 'edgesOut')").
  Use `npx npm@11 install`.
- Textos, commits e documentação em português.
