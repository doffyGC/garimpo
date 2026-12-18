# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

O usuário principal é o **analista de licitações**: um profissional de uma empresa fornecedora, ou de uma assessoria que atende várias empresas, que acompanha editais de várias frentes e faz triagem todos os dias. Ele passa boa parte do expediente no sistema, decide rápido o que descartar e o que vale abrir, e precisa de listas densas, filtros e atalhos.

Dentro de uma empresa há papéis: administrador, editor e leitor. O leitor pode ser, por exemplo, um gestor que só consulta os resultados.

## Product Purpose

O Garimpo monitora o PNCP (Portal Nacional de Contratações Públicas) e avisa, na própria interface e por e-mail, quando surge uma licitação que interessa à empresa. Ele existe porque o PNCP não tem busca por palavra-chave nem alertas, e acompanhar milhares de editais na mão não escala.

Sucesso é o analista encontrar as oportunidades certas antes do encerramento das propostas, sem varrer o portal todo dia.

## Positioning

**Aderência por produto.** Cada garimpo (pesquisa salva) representa um produto ou serviço que a empresa fornece. O sistema mostra o quanto cada licitação combina com aquele produto, item a item, e não apenas se uma palavra-chave apareceu no objeto. Os concorrentes (Effecti, ConLicitação, Alerta Licitação, Siga Pregão) entregam listas de editais por palavra-chave ou perfil.

## Operating Context

- O expediente é de triagem: abrir os resultados novos, descartar, marcar como interessante, abrir o edital e os itens.
- A fonte de dados é a API pública de consulta do PNCP. O sistema sincroniza as contratações com proposta aberta para um banco local (detalhes em `docs/pncp-api.md`).
- Os prazos importam: data de abertura e de encerramento das propostas, modalidade (Pregão Eletrônico, Dispensa, Concorrência...), órgão, UF e valor estimado.
- Os documentos do edital (PDFs) ficam no PNCP. O Garimpo aponta para eles e não os hospeda.
- O PNCP pode ficar instável, e o sistema precisa deixar isso visível.

## Capabilities and Constraints

- Contas com empresa (workspace), membros e papéis admin/editor/viewer.
- Garimpos com: palavras-chave (incluídas e excluídas), órgãos, UFs, modalidades, faixa de valor, número mínimo de itens, frequência de busca, canais de notificação (interface e e-mail) e ordenação dos resultados.
- Resultados por garimpo com status: novo, visto, interessante, descartado. Esse histórico alimenta os relatórios.
- Detalhe da licitação com itens e arquivos vindos do PNCP.
- Notificações na interface e por e-mail, incluindo o aviso de PNCP instável.
- Fora do escopo: guardar a credencial gov.br/Compras.gov.br do usuário e enviar propostas.
- Terminologia: "garimpo" = pesquisa salva; "licitação" ou "contratação" = registro do PNCP; "aderência" = o quanto uma licitação combina com um garimpo.
- Requisitos herdados da proposta original: interface responsiva, funcionar nos navegadores comuns, aprendizado em menos de 2 horas.
- Em aberto: modelo de preço, a fórmula exata de aderência e o provedor de e-mail.

## Brand Commitments

- Nome: **Garimpo**. A metáfora é peneirar milhares de editais para achar o que vale ouro.
- Voz **direta e próxima**, como um colega experiente: "Achamos 3 licitações novas para Notebooks". Pode brincar com a metáfora do garimpo, mas sem exagero e nunca à custa da clareza.
- Idioma: português do Brasil.
- O protótipo da residência (luciegrillo/res-tic, MUI) é referência de fluxos, **não** de visual. O usuário pediu algo moderno e sem cara de template genérico de IA.
- **Linguagem visual: "garimpo sóbrio"** (dezembro de 2026, substituiu o padrão da categoria, que o usuário achou sem sal e pouco intuitivo). Areia, verde-petróleo e ouro, com cara de ferramenta de trabalho: o ouro marca só o que combinou. Régua de acabamento continua o Notion: calmo, legível e fácil para iniciantes.

## Evidence on Hand

- Dados reais do PNCP, acessíveis pela API pública (havia 13.615 contratações com proposta aberta em 2026-12-17).
- Não há clientes, depoimentos, métricas ou preços. Nada disso deve ser inventado.
- Ainda não há logo nem assets de marca.

## Product Principles

1. **A triagem é o produto.** Cada tela serve para decidir rápido o que merece atenção.
2. **Mostrar por que combinou.** Toda licitação exibida explica sua aderência ao garimpo: quais termos e quais itens.
3. **Prazo em primeiro plano.** Uma oportunidade perdida por prazo é o pior erro possível.
4. **Honestidade sobre a fonte.** Deixar claro quando o dado veio do PNCP, quando foi atualizado e quando a fonte está instável.

## Accessibility & Inclusion

WCAG 2.1 AA como base. O uso é intenso durante o dia todo, então navegação por teclado completa na triagem e texto legível em telas densas.
