# API do PNCP: o que sabemos

Comportamento conferido na prática em 2026-12-17. A documentação oficial fica em
<https://pncp.gov.br/api/consulta/swagger-ui/index.html>, e o manual de consultas
está no portal gov.br do PNCP.

## Endpoints usados

Base: `https://pncp.gov.br/api`. Nenhum endpoint de consulta exige autenticação.

| Uso | Endpoint | Observações |
|---|---|---|
| Contratações com proposta aberta | `GET /consulta/v1/contratacoes/proposta` | `dataFinal` (yyyyMMdd) e `pagina` obrigatórios. **Não** exige modalidade. Filtros: `codigoModalidadeContratacao`, `uf`, `codigoMunicipioIbge`, `cnpj`, `codigoUnidadeAdministrativa`. |
| Contratações por data de publicação | `GET /consulta/v1/contratacoes/publicacao` | Exige `dataInicial`, `dataFinal` **e** `codigoModalidadeContratacao` (responde 403 sem ela). |
| Contratações por data de atualização | `GET /consulta/v1/contratacoes/atualizacao` | Mesmos obrigatórios da anterior. Útil para sincronização incremental. |
| Detalhe de uma contratação | `GET /consulta/v1/orgaos/{cnpj}/compras/{ano}/{sequencial}` | A rota antiga `/pncp/v1/orgaos/...` responde 301 apontando para esta. |
| Itens | `GET /pncp/v1/orgaos/{cnpj}/compras/{ano}/{sequencial}/itens` | Lista simples, sem paginação. |
| Arquivos (edital, anexos) | `GET /pncp/v1/orgaos/{cnpj}/compras/{ano}/{sequencial}/arquivos` | Cada arquivo tem `url` para download. |

## Regras práticas

- `tamanhoPagina` vai **até 50**. Com 51 ou mais, a API responde 400 "Tamanho de página inválido".
- A resposta paginada traz `data`, `totalRegistros`, `totalPaginas`, `numeroPagina`, `paginasRestantes` e `empty`.
- Uma consulta sem resultados pode responder **204** sem corpo.
- Em 2026-12-17 havia **13.615** contratações com proposta aberta (cerca de 273 páginas de 50).
- `numeroControlePNCP` (por exemplo `82765488000102-1-000015/2023`) identifica a contratação e se decompõe em `{cnpj}-{?}-{sequencial}/{ano}`. Ver `parseNumeroControle` em `apps/api/src/pncp/pncp.client.ts`.
- O portal também usa um endpoint de busca textual (`/api/search`), mas ele não é documentado e recusou a conexão nos testes. **Não dependa dele.**

## Modalidades (Lei 14.133)

Ver `MODALIDADES` em `apps/api/src/pncp/pncp.types.ts`. Exemplos: 6 = Pregão Eletrônico,
8 = Dispensa, 12 = Credenciamento.
