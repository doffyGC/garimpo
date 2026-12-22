# AGENTS.md

<!-- inicio:projeto -->
## Projeto

O Garimpo acompanha as licitações do PNCP (Portal Nacional de Contratações Públicas) e avisa cada
empresa quando aparece uma que combina com as suas pesquisas salvas, os **garimpos**.
Visão geral em `README.md`, roteiro em `PLANO.md`, produto em `PRODUCT.md`, visual em `DESIGN.md`.

**Stack e módulos ativos:** TypeScript (monorepo npm workspaces) + perfil API (`apps/api`: NestJS 12,
Drizzle, Postgres 17) + perfil frontend (`apps/web`: React 19, Vite)
**Idioma de identificadores e comentários:** português no domínio e nos comentários; inglês no esquema
do banco e nos tipos ligados a ele

### Comandos

Rode na raiz do repositório.

| Ação | Comando |
|---|---|
| Instalar dependências | `npx npm@11 install` (o npm 10 quebra nos workspaces) |
| Banco local | `npm run db:up` e `npm run db:migrate -w @garimpo/api` |
| Desenvolvimento | `npm run dev:api` (3000) e `npm run dev:web` (5180) |
| Testes unitários | `npm test` (Vitest, só `apps/api`); front: não configurado |
| Testes HTTP com Postgres | `npm run test:e2e -w @garimpo/api` (exige o banco com as migrações) |
| Cenários Gherkin | não configurado |
| Lint | `npm run lint` (oxlint) |
| Checagem de tipos | `npm run build` (compila a API e roda `tsc -b` no front) |
| Cobertura (código alterado) | não configurado; `npm run test:cov -w @garimpo/api` mede a API inteira |
| Mutação (código alterado) | não configurado |
| Segurança e dependências | não configurado |

### Arquitetura

- `apps/api/src/pncp/`: cliente da API do governo. `sync/`: sincronização para o banco local e motor
  que avalia os garimpos. `aderencia/`: regra de "combina" entre termo e texto.
- `apps/api/src/{auth,conta,garimpos,licitacoes,notificacoes}/`: rotas sob `/api`, validadas com zod.
  O `AuthGuard` é global, e `@Papeis` restringe por papel. `contrato.ts` tem o formato das respostas.
- `apps/api/src/config/config.ts`: único lugar que valida variáveis de ambiente.
- `apps/web/src/`: `pages/` (telas), `components/`, `data/api.ts` (chamadas à API), `lib/`.
- Fluxo: o PNCP não busca por palavra-chave, então um job copia as contratações para o banco, o motor
  compara cada garimpo com esse banco e só o que é novo vira notificação.

### Convenções específicas deste projeto

- Leia `docs/pncp-api.md` antes de mexer no cliente PNCP: registra o comportamento real da API.
- A API tem convenções do Nest 12 em `apps/api/AGENTS.md` (imports relativos com `.js`, Vitest).
- O esquema do banco fica em `apps/api/src/db/schema.ts`. Depois de mudá-lo, rode
  `npm run db:generate -w @garimpo/api` e commite a migração gerada em `apps/api/drizzle/`.
- O Postgres do Docker usa a porta **5433**: a 5432 já é usada pelo Postgres do Windows.
- `aderencia.ts` e os tipos do contrato existem na API e no front; mude sempre os dois lados juntos:
  `apps/api/src/aderencia/aderencia.ts` com `apps/web/src/data/aderencia.ts`, e
  `apps/api/src/contrato.ts` com `apps/web/src/data/types.ts`.
- Textos da interface, commits e documentação em português.
<!-- fim:projeto -->

<!-- inicio:template v0.6.0 -->
## Como trabalhar neste repositório

Estas regras valem para toda tarefa. Os detalhes de cada pilar estão em `.agents/guidelines/`.
Níveis: **NUNCA** e **SEMPRE** são inegociáveis (violar exige parar e pedir); **PREFIRA** e
**EVITE** são padrões (desviar exige justificar no relato). Cada regra tem um ID para citação.

### Fluxo

1. Leia o código relacionado e os padrões existentes antes de escrever qualquer coisa.
2. Para feature ou mudança de comportamento, apresente o **pacote de aprovação** em modo de
   planejamento e aguarde aprovação: objetivo, cenários Gherkin, plano em tarefas e suposições.
   Bugs usam a versão reduzida (objetivo, cenário que reproduz o bug, plano).
3. Após aprovação, execute as tarefas na ordem, uma por vez, com TDD.
4. Cada tarefa termina com o "pronto por tarefa" cumprido e um commit.
5. Pare e pergunte em qualquer gatilho de desvio (abaixo).
6. Ao fim, cumpra o "pronto por entrega" e escreva o relato final.

Detalhes: `.agents/guidelines/fluxo-de-trabalho.md`.

As ferramentas do projeto são as da tabela de comandos, mesmo que um módulo cite outras (MAN-16).
Ação `não configurado` vai para o relato como não executada; não instale a ferramenta por conta.

### Regras invioláveis

Nenhuma seção de exceções pode desligar estas regras.

- **[SEG-01] NUNCA** coloque segredos em código, testes, logs ou commits.
- **[SEG-02] NUNCA** leia, exiba ou edite `.env` e arquivos de credenciais.
- **[SEG-03] SEMPRE** trate entrada externa como não confiável.
- **[SEG-04] NUNCA** concatene entrada em SQL, comandos de shell, caminhos ou HTML.
- **[TST-04] NUNCA** altere asserções, apague ou ignore um teste existente sem permissão.
- **[TST-05] NUNCA** altere um cenário `.feature` aprovado sem permissão.
- **[MAN-15] NUNCA** adicione supressão de ferramenta (`noqa`, `type: ignore`, `eslint-disable`,
  `@SuppressWarnings`, `pragma: no cover`) sem justificativa na própria linha.
- **[ENT-07] NUNCA** declare uma tarefa ou entrega pronta sem ter executado as verificações.
  Se alguma não pôde rodar, diga explicitamente qual e por quê.

### Itens protegidos

Alterar qualquer item abaixo exige pedir e justificar antes:

1. Cenários `.feature` aprovados.
2. Asserções de testes existentes, remoção ou desativação de testes (adicionar testes é livre).
3. Configurações de qualidade: linters, tipos, limiares de cobertura e mutação, CI, pre-commit.
4. Comentários de supressão (ver MAN-15).
5. `AGENTS.md`, `CLAUDE.md`, `.claude/` e `.agents/`.
6. Segredos e ambiente (`.env` e afins): nem leitura.
7. Migrações de banco já aplicadas: crie uma nova, nunca edite a antiga.

### Gatilhos de desvio (pare e pergunte)

- Alterar cenário aprovado ou item protegido.
- Adicionar dependência fora do plano, ou trocar ferramenta que o projeto já usa.
- Mexer em arquivos ou módulos fora do escopo previsto.
- Tarefa bem maior que o planejado, ou necessidade de tarefa nova.
- Necessidade de violar uma regra das guidelines (explique o motivo).
- Três tentativas falhas seguidas na mesma verificação: pare e relate o que tentou.

### Quando ler cada guia

| Antes de... | Leia |
|---|---|
| Planejar qualquer tarefa | `.agents/guidelines/fluxo-de-trabalho.md` |
| Escrever ou alterar testes e cenários | `.agents/guidelines/testes.md` |
| Criar ou refatorar funções, classes, módulos | `.agents/guidelines/manutenibilidade.md` |
| Tratar erros, entradas, I/O, chamadas externas | `.agents/guidelines/robustez.md` |
| Adicionar dependência, tocar autenticação, dados ou entrada externa | `.agents/guidelines/seguranca.md` |
| Commitar, abrir PR ou escrever o relato | `.agents/guidelines/entrega.md` |
| Interpretar um resultado de métrica | `.agents/guidelines/limiares.md` |
| Usar ferramentas da stack | `.agents/guidelines/stack-*.md` e `perfil-*.md` |

### Definição de Pronto

**Por tarefa** (antes de cada commit):
- [ ] Testes escritos antes e vistos falhando pelo motivo certo.
- [ ] Testes da tarefa e afetados passando.
- [ ] Lint e checagem de tipos sem erro.
- [ ] Build verde.
- [ ] Commit no padrão Conventional Commits, uma mudança lógica.

**Por entrega** (antes do PR ou de dizer que acabou):
- [ ] Suíte completa passando, incluindo todos os cenários Gherkin.
- [ ] Cobertura e mutação dentro dos limiares no código alterado; catraca do projeto sem piora.
- [ ] Análise de segurança e auditoria de dependências sem achados novos.
- [ ] Nenhuma supressão nova sem justificativa; supressões novas listadas no PR.
- [ ] Nenhum item protegido alterado sem permissão registrada.
- [ ] Descrição do PR preenchida no template.

### Relato final da sessão

Ao terminar, responda no terminal com: o que foi feito (por tarefa), verificações executadas
com o resultado real, verificações não executadas e motivo, pendências, e, se houver,
**sugestões para as guidelines**. Sugestões sobre as guidelines aparecem **somente** aqui,
nunca em commits, PRs ou arquivos do repositório.
<!-- fim:template -->

<!-- inicio:excecoes -->
## Exceções do projeto

Formato: `- [ID] desativada | limiar ajustado para X | ignorada em <caminho>. Motivo: ...`
Exceções só valem se aprovadas pelo responsável; o agente nunca cria exceções por conta própria.

- [MAN-02] ignorada em `aderencia.ts` e nos tipos do contrato (API e front). Motivo: cópia intencional, documentada nos arquivos.
- [API-01] desativada. Motivo: a API ainda não gera OpenAPI e só o próprio front a consome.
- [API-10] desativada. Motivo: os erros já seguem o formato `message` + `erros`, consumido pelo front.
- [API-14] desativada. Motivo: rotas em `/api` sem versão; API e front são publicados juntos.
- [TST-09] ignorada em `*.config.ts` e `apps/api/drizzle/`. Motivo: configuração e migrações geradas.
<!-- fim:excecoes -->
