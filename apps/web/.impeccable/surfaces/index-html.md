---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["src/main.tsx"]
---

# Surface: app do Garimpo (apps/web)

Modo: Operate. Público: o analista de licitações, que passa o dia fazendo triagem. Tarefa: ver o que importa hoje em todos os garimpos, decidir (interessa ou descarta), abrir o detalhe com itens e arquivos, criar e ajustar garimpos vendo a prévia do que vão achar, gerenciar a equipe.
Restrições: ainda não há API; o front usa uma camada de dados simulada e tipada. Português do Brasil, voz direta e próxima. Substitui o mundo "canon" anterior (o usuário achou sem sal e pouco intuitivo).

## Direction contract

THESIS: Garimpo é peneirar cascalho para achar ouro, como ferramenta de trabalho sóbria. O ouro só aparece onde o produto entrega valor (o que combinou); todo o resto é areia e petróleo calmos. Recusa o SaaS branco com um azul, cards de métrica e enfeite de mineração.
OWN-WORLD: área de trabalho em areia clara (#f8f6f1) com superfícies brancas e bordas areia; barra lateral em verde-petróleo escuro (#10302d) com texto areia; ação em petróleo (#145c55); ouro (#d29a1c) reservado para pepitas (aderência, contagem de novas, termos que combinaram); terra (#b3401f) só para prazo crítico. Títulos e números grandes em Schibsted Grotesk (tradição dos diários oficiais e jornais onde edital é publicado), dados em Inter com algarismos tabulares. Raio 6–10px, sombra só em flutuantes.
STORY: o analista abre em Hoje, vê o que encerra em breve e as novas de cada garimpo, decide cada linha com botões nomeados (ou j/k/i/d), abre o detalhe que começa pelo veredito, e ao criar um garimpo vê ao vivo quantas licitações ele acharia.
FIRST VIEWPORT: barra lateral petróleo (marca, Hoje, Garimpos, Notificações, Equipe, lista de garimpos com pepita de novas, status PNCP no rodapé). Área principal de Hoje: saudação em Schibsted, uma frase com contagens, faixa "Encerram em breve" com contagem regressiva grande à esquerda de cada linha, depois "Novas por garimpo". Ação principal: Interessa / Descartar em cada linha.
FORM: mundo próprio "garimpo sóbrio", escolhido pelo usuário entre três propostas (opção a). seed: none (pinned) — "1 - a" = "Garimpo com sobriedade: ouro, terra e areia, mas com cara de ferramenta de trabalho"; fluxos e visual juntos ("2 - pode começar pelos fluxos e pelo visual juntos"). Assinatura: o medidor de pepitas (um grão por item; ouro quando o item combina).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
