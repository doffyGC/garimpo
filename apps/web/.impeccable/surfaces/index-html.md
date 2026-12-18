---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["src/App.tsx"]
---

# Surface: app do Garimpo (apps/web)

Modo: Operate. Público: o analista de licitações, que passa o dia fazendo triagem. Tarefa: ver o que é novo em cada garimpo, decidir (interessante ou descartada), abrir o detalhe com itens e arquivos, ajustar garimpos, gerenciar a equipe.
Restrições: ainda não há API; o front usa uma camada de dados simulada e tipada, que depois é trocada pelas chamadas reais. Português do Brasil, voz direta e próxima.

## Direction contract

THESIS: Garimpo é o padrão da categoria executado no nível de acabamento do Notion: calmo, legível, sem truques. Recusa cards de métrica como estrutura, pílulas berrantes e tabela com cara de planilha; os números vivem no texto e na tabela.
OWN-WORLD: fundo branco, barra lateral em cinza neutro quase branco, texto quase preto, cinzas neutros, um único azul (#2563EB) para ação, seleção e "nova". Inter variável auto-hospedada, algarismos tabulares. Bordas de 1px bem claras, raio 6–8px, sombra só em menus e popovers. Status como ponto de cor + texto (nova, vista, interessante, descartada).
STORY: o analista abre o app, vê na barra lateral quantas novas tem cada garimpo, entra num deles, lê uma linha de resumo e a tabela ordenada por prazo, marca as licitações em segundos (também pelo teclado: j/k, i, d) e abre o detalhe só quando vale.
FIRST VIEWPORT: barra lateral de 240px (marca, navegação, lista de garimpos com contagem de novas, aviso de status do PNCP no rodapé). Área principal: título do garimpo, uma linha de resumo com contagens e frequência, abas de status, filtros, tabela de licitações (objeto e órgão, UF, modalidade, prazo, valor, status, ações). Ação principal: marcar a linha.
FORM: canon (padrão da categoria), escolhido pelo usuário; régua de acabamento: Notion. seed:ada684c818e51582
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
