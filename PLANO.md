# Plano do MVP

Requisitos de origem: proposta de imersão "Busca de Licitações na API de Compras
Públicas" (Residência em TIC, Unipampa, turma 16). Abaixo, o que cada requisito
virou e a ordem de construção.

## Decisões sobre os requisitos

| Requisito original | Decisão |
|---|---|
| Guardar o login do usuário no Compras.gov.br | **Fora do MVP.** A API de consulta do PNCP é pública e não pede login. Guardar uma credencial gov.br (que tem 2FA) seria um risco de segurança e de LGPD sem ganho nenhum. Volta à mesa só se surgir um recurso que exija login (por exemplo, enviar proposta). |
| Gestão de conexões | Vira **fontes de dados**: o PNCP no MVP, outras fontes (como os dados abertos do Compras.gov.br) depois. |
| Pesquisar por palavra-chave | O PNCP não tem esse filtro. O Garimpo sincroniza as contratações para o banco e busca localmente (ver README). |
| Número mínimo de itens | Os itens vêm de um endpoint separado. Busca-se os itens só das contratações que já passaram no filtro de palavra-chave. |
| Avisar se o sistema do governo cair | Health check do job de sincronização (`sync_runs`) + notificação `pncp_unavailable`. |
| Tráfego seguro | HTTPS no deploy, cookie de sessão httpOnly/Secure/SameSite, senhas com argon2. |
| Testes unitários e de integração | Vitest: unitários ao lado do código, e2e em `apps/api/test`, integração com Postgres real no CI. |

## Fase 0: fundação (feito)

- [x] Monorepo com npm workspaces, NestJS 12 e React 19 + Vite
- [x] Cliente PNCP tipado, com erros que separam "PNCP fora do ar" de "requisição errada", e testes
- [x] Esquema inicial do banco (Drizzle) com full-text em português, validado no Postgres 17
- [x] Docker Compose, `.env.example`, CI (lint, testes, build)

## Fase 1: dados

- [x] Integrar o Drizzle ao Nest (módulo próprio) e validar o env com zod
- [x] Job de sincronização: paginar `/contratacoes/proposta`, fazer upsert em `tenders`, registrar em `sync_runs`
- [x] Retry com backoff e limite de taxa nas chamadas ao PNCP (inclui 429 com Retry-After)
- [x] Busca de itens sob demanda, com cache em `tender_items`
- [x] Postgres no CI para testes de integração
- [ ] Busca sem acento (extensão `unaccent` com uma configuração de texto própria)

## Fase 2: contas e garimpos

- [x] Cadastro e login (sessão em cookie httpOnly), senhas com argon2
- [x] Empresa (workspace), convite de membros, papéis admin/editor/viewer com guards (o convite ainda não manda e-mail: vale ao se cadastrar com o endereço)
- [x] CRUD de garimpos com validação (zod via Standard Schema)
- [x] Motor de matching: roda cada garimpo na frequência configurada, grava em `search_matches`
- [x] Notificações na interface
- [ ] Notificações por e-mail (Resend ou SES), com resumo das novas licitações
- [x] Aderência mais precisa: o termo vale como palavra inteira, no singular ou no plural ("computador" não pega "computadorizada")
- [x] Endpoints de resultados (com status) e detalhe da licitação com itens e arquivos
- [ ] Relatório por período com exportação CSV

## Fase 3: front

- [x] Redesenho da interface: padrão da categoria, com o Notion como régua de acabamento (ver PRODUCT.md e DESIGN.md)
- [x] Telas (primeiro com dados sintéticos, hoje ligadas à API): resultados com triagem pelo teclado, detalhe com itens e arquivos, garimpos, editor de garimpo, notificações, equipe, perfil, login e cadastro
- [x] Banner de "PNCP instável", estados de vazio, carregamento e erro, layout responsivo
- [x] Trocar a camada simulada (`apps/web/src/data/api.ts`) pelas chamadas reais da API
- [x] Autenticação real
- [ ] Esconder ações de edição para o papel leitor (hoje só a triagem some; a API recusa o resto)
- [ ] Testes de componentes e e2e do front

## Fase 4: lançamento

- [ ] Deploy (API + Postgres gerenciado + front estático) com HTTPS
- [ ] Observabilidade básica (logs estruturados, alerta de falha do sync)
- [ ] Documentação de uso (meta: um iniciante aprende em menos de 2 horas)
- [ ] Termos de uso e política de privacidade (LGPD)
