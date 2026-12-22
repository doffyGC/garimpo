# Entrega e rastreabilidade (ENT)

Tudo o que torna a revisão humana rápida e o histórico útil.

## Commits

- **[ENT-01] SEMPRE** use Conventional Commits no título: `tipo(escopo opcional): descrição`,
  no imperativo, com até 72 caracteres. Tipos: `feat`, `fix`, `refactor`, `test`, `docs`,
  `style`, `perf`, `build`, `ci`, `chore`. A descrição segue o idioma do código.
  Por quê: histórico padronizado é pesquisável e permite gerar changelog.
  Verificado por: hook de commit (quando configurado) + revisão.

- **[ENT-02] SEMPRE** faça um commit por tarefa ou mudança lógica. **NUNCA** misture
  refatoração com mudança de comportamento no mesmo commit.
  Por quê: commit misturado não pode ser revisado nem revertido com segurança.
  Verificado por: revisão.

- **[ENT-03] SEMPRE** explique no corpo do commit o **porquê** quando não for óbvio, e marque
  quebra de compatibilidade com `!` no tipo ou `BREAKING CHANGE:` no corpo.
  Por quê: o diff mostra o quê; só o commit guarda o porquê.
  Verificado por: revisão.

- **[ENT-04] NUNCA** commite direto na branch principal nem reescreva histórico compartilhado
  (`push --force`, rebase de branch publicada).
  Por quê: protege o trabalho de outras pessoas e a rastreabilidade.
  Verificado por: proteção de branch + revisão.

## Pull requests

- **[ENT-05] SEMPRE** preencha a descrição do PR com o template do projeto: o que mudou, por
  quê, como foi verificado, o que ficou de fora e onde olhar com atenção. O objetivo, o plano
  e as suposições do pacote de aprovação vão aqui.
  Por quê: o PR é o registro permanente da intenção; documentos de spec soltos apodrecem.
  Verificado por: revisão.

- **[ENT-06] SEMPRE** liste no PR: supressões novas (com justificativa), desvios do plano
  aprovados durante a execução (descritos em linguagem de projeto, ver ENT-08) e verificações
  que não puderam ser executadas.
  Por quê: o revisor precisa saber exatamente onde a confiança é menor.
  Verificado por: revisão.

- **[ENT-07] NUNCA** declare uma tarefa ou entrega pronta sem ter executado de fato as
  verificações da Definição de Pronto. Reporte o resultado real; se algo não pôde rodar,
  diga qual e por quê.
  Por quê: "tudo passou" e "tudo que rodei passou" exigem níveis de revisão muito diferentes.
  Regra inviolável.
  Verificado por: CI + revisão.

- **[ENT-08] NUNCA** mencione as guidelines, sugestões sobre elas ou detalhes do processo do
  agente em commits, PRs ou arquivos do repositório. Use linguagem de projeto
  ("não testei a integração com o banco porque...").
  Por quê: PRs e commits são públicos para todos os membros do repositório.
  Verificado por: revisão.

## Documentação

- **[ENT-09] SEMPRE** atualize a documentação afetada quando comportamento, configuração ou
  interface mudam (README, documentação de API, `.env.example`).
  Por quê: documentação desatualizada é pior que nenhuma.
  Verificado por: revisão.

## Relato da sessão

- **[ENT-10] SEMPRE** encerre a sessão com o relato no terminal: o que foi feito por tarefa,
  verificações executadas com resultado real, verificações não executadas e motivo,
  pendências, e, se houver, sugestões para as guidelines (somente aqui).
  Por quê: é o resumo que orienta a revisão e alimenta a evolução do template.
  Verificado por: revisão.
