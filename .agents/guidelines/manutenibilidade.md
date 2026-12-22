# Manutenibilidade e design (MAN)

Código que funciona mas ninguém consegue mudar com segurança é dívida. Agentes tendem a
resolver problemas empilhando código; estas regras existem para impedir isso.

## Consistência e duplicação

- **[MAN-01] SEMPRE** siga os padrões já usados no projeto (estrutura de pastas, nomes,
  estilo, bibliotecas) antes de preferências gerais destas guidelines.
  Por quê: consistência dentro do projeto vale mais que a "melhor prática" isolada.
  Verificado por: revisão.

- **[MAN-02] NUNCA** duplique lógica. Antes de criar uma função, procure se algo equivalente
  já existe e reutilize ou generalize.
  Por quê: duplicação é a forma mais comum de agentes degradarem um código.
  Verificado por: ferramenta de duplicação + revisão.

- **[MAN-16] NUNCA** troque framework, biblioteca ou ferramenta que o projeto já usa (testes, lint,
  pacotes, build) sem pedido explícito. A tabela de comandos do `AGENTS.md` prevalece sobre as
  ferramentas citadas nos módulos; as regras continuam valendo com a ferramenta do projeto.
  Por quê: migrar ferramenta é decisão do responsável, e os padrões dos módulos são para projetos
  novos.
  Verificado por: revisão + permissão (manifestos em `ask`).

## Tamanho e complexidade

- **[MAN-03] SEMPRE** respeite os limiares de tamanho e complexidade (`limiares.md`).
  Ao estourar, quebre a função ou classe; não peça exceção como primeira saída.
  Por quê: funções pequenas são mais fáceis de testar, nomear e revisar.
  Verificado por: linter / ferramenta de métricas.

- **[MAN-04] SEMPRE** mantenha uma responsabilidade por função e por classe. Se o nome
  precisa de "e" para ser honesto, são duas.
  Por quê: responsabilidades misturadas mudam por motivos diferentes e geram conflito.
  Verificado por: revisão.

## Nomes e legibilidade

- **[MAN-05] SEMPRE** use nomes que revelem intenção, sem abreviações obscuras. Booleanos
  como pergunta (`esta_ativo`, `tem_permissao`), funções como ação (`calcular_frete`).
  Por quê: nome bom elimina a necessidade de comentário.
  Verificado por: revisão.

- **[MAN-06] EVITE** números e strings mágicos; use constantes nomeadas.
  Por quê: `if idade >= IDADE_MINIMA` explica a regra; `if idade >= 18` não.
  Verificado por: linter (quando houver regra) + revisão.

- **[MAN-07] SEMPRE** siga o idioma de identificadores e comentários declarado no `AGENTS.md`;
  na ausência de declaração, siga o que o projeto já usa.
  Por quê: código com idiomas misturados é inconsistente e confuso.
  Verificado por: revisão.

## Design

- **[MAN-08] EVITE** abstração prematura. Crie interfaces, classes base ou camadas genéricas
  só quando houver pelo menos dois ou três usos reais.
  Por quê: abstração especulativa adiciona indireção sem benefício e costuma errar o formato.
  Verificado por: revisão.

- **[MAN-09] PREFIRA** composição a herança.
  Por quê: hierarquias profundas acoplam e são difíceis de mudar.
  Verificado por: revisão.

- **[MAN-10] PREFIRA** funções puras e isole efeitos colaterais (I/O, banco, rede, relógio)
  nas bordas do sistema.
  Por quê: lógica pura é trivial de testar; efeito colateral espalhado não é.
  Verificado por: revisão.

- **[MAN-11] NUNCA** deixe código morto: remova imports, variáveis, funções e arquivos que a
  sua mudança criou e não usou, ou tornou órfãos.
  Por quê: código morto confunde quem lê e quem busca.
  Verificado por: linter.

## Comentários

- **[MAN-12] SEMPRE** comente o **porquê** (decisão não óbvia, contorno de bug de biblioteca,
  regra de negócio estranha). **NUNCA** comente o **o quê** que o código já diz.
  Por quê: comentário que repete o código envelhece e passa a mentir.
  Verificado por: revisão.

- **[MAN-13] SEMPRE** limite comentários em linha a no máximo 2 linhas. Docstrings apenas em
  código público (API, funções exportadas), com resumo de uma linha e detalhes só do que não
  é óbvio pela assinatura.
  Por quê: comentário longo indica código que deveria ser mais claro ou documentação no
  lugar errado.
  Verificado por: revisão.

- **[MAN-14] NUNCA** deixe código comentado nem comentários narrando a mudança
  (`// novo`, `// corrigido`, `// alterado para usar X`). TODO só com o que falta e por quê,
  e listado também no PR.
  Por quê: o histórico pertence ao git e ao commit, não ao código.
  Verificado por: revisão.

## Supressões

- **[MAN-15] NUNCA** adicione supressão de ferramenta (`# noqa`, `# type: ignore`,
  `eslint-disable`, `@ts-ignore`, `@SuppressWarnings`, `pragma: no cover`, etc.) sem
  justificativa na própria linha. Toda supressão nova é listada no PR.
  Por quê: supressão é o jeito mais silencioso de burlar uma verificação. Regra inviolável.
  Verificado por: revisão + hook (v3).
