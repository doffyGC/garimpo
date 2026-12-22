# Perfil Frontend (FE)

**Tipo:** perfil
**Stacks:** TypeScript (React)
**Versão do núcleo compatível:** 0.5 ou superior

Riscos que o perfil cobre: testes presos à implementação, interfaces inacessíveis, XSS e
segredos expostos no navegador, componentes duplicados do design system e estado gerenciado de
forma frágil.

## Ferramentas

| Medida | Ferramenta |
|---|---|
| Testes de componente | Testing Library (`@testing-library/react`, `user-event`) + Vitest |
| API simulada na camada de rede | msw |
| Cenários Gherkin | quickpickle, no nível de componente |
| Ponta a ponta (E2E) | Playwright (projetos existentes com Cypress mantêm o Cypress) |
| Acessibilidade no código | `eslint-plugin-jsx-a11y` |
| Acessibilidade nos testes | axe (`vitest-axe` nos componentes, `@axe-core/playwright` no E2E) |
| Regras de hooks | `eslint-plugin-react-hooks` |
| Sanitização de HTML | DOMPurify |
| Estado do servidor | TanStack Query |

Ajuste no `eslint.config.mjs` do módulo TypeScript (ver "Ajustes de limiares"):

```javascript
{
  files: ['src/**/*.tsx'],
  rules: {
    'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
  },
},
```

## Testes

- **[FE-01] SEMPRE** organize os testes em três camadas: lógica pura (hooks, formatadores,
  validações) com testes unitários; componentes com Testing Library e cenários Gherkin; e
  E2E com Playwright **só para os fluxos críticos**, marcados e fora da mutação, mas dentro do
  "pronto por entrega".
  Por quê: o que é rápido valida a lógica e entra na mutação; o que é lento valida a integração.
  Verificado por: revisão.

- **[FE-02] SEMPRE** busque elementos pelo papel e pelo nome acessível
  (`getByRole('button', { name: 'Salvar' })`). **NUNCA** por classe CSS, `data-testid` como
  primeira opção ou estrutura interna, e **NUNCA** teste estado interno do componente.
  Por quê: o teste sobrevive a mudanças visuais, e elemento que não se acha pelo papel
  provavelmente não é acessível.
  Verificado por: revisão.

- **[FE-03] SEMPRE** simule a API na camada de rede com msw. **NUNCA** mocke os módulos de
  acesso a dados do próprio projeto.
  Por quê: o componente é testado com o código real de busca de dados (TST-14).
  Verificado por: revisão.

## Acessibilidade

- **[FE-04] SEMPRE** use HTML semântico: `<button>` para ação, `<a>` para navegação, `<label>`
  em todo campo, texto alternativo em imagem informativa. **NUNCA** `<div onClick>`.
  Por quê: elementos semânticos já vêm com teclado, foco e leitura de tela.
  Verificado por: `jsx-a11y` + axe.

- **[FE-05] SEMPRE** garanta que tudo funcione só com teclado, com foco visível.
  Por quê: requisito da WCAG 2.2 AA, alvo de todo projeto.
  Verificado por: testes E2E + revisão.

- **[FE-06] NUNCA** introduza violação nova de acessibilidade detectada pelo axe ou pelo
  `jsx-a11y`. O que as ferramentas não pegam (ordem de leitura, qualidade do texto alternativo,
  clareza do fluxo) fica para revisão.
  Por quê: as ferramentas pegam cerca de um terço dos problemas; o resto precisa de olhar humano.
  Verificado por: axe + `jsx-a11y` + revisão.

## Segurança no navegador

- **[FE-07] NUNCA** use `dangerouslySetInnerHTML` sem sanitizar o conteúdo com DOMPurify.
  Por quê: é a porta clássica de XSS no React.
  Verificado por: ESLint + revisão.

- **[FE-08] NUNCA** guarde tokens de autenticação no `localStorage` ou `sessionStorage`; use
  cookie `httpOnly` definido pelo backend.
  Por quê: qualquer XSS consegue ler o armazenamento local.
  Verificado por: revisão.

- **[FE-09] NUNCA** coloque segredo em variável de ambiente do frontend (`VITE_*`,
  `NEXT_PUBLIC_*` e afins). Chaves privadas ficam sempre no backend.
  Por quê: essas variáveis vão literalmente para o código que o navegador baixa.
  Verificado por: scanner de segredos + revisão.

- **[FE-10] SEMPRE** valide na fronteira (com Zod) os dados recebidos da API.
  Por quê: o frontend não deve presumir que o backend respondeu no formato esperado.
  Verificado por: testes + revisão.

## Design system

- **[FE-11] SEMPRE** use os componentes do design system do projeto antes de criar qualquer
  coisa. Se um componente não funcionar para o caso (bug ou falta de recurso), isso é gatilho
  de desvio: relate o que falha, com evidência (de preferência um teste que reproduz o
  problema). Componente próprio aprovado segue os tokens e as regras de acessibilidade do
  design system, e a substituição é registrada nas convenções do projeto no `AGENTS.md`.
  Por quê: evita duplicação silenciosa e garante que todo agente use a mesma substituta.
  Verificado por: revisão.

- **[FE-12] NUNCA** use valores visuais literais (cor hexadecimal, tamanhos em `px`, sombras
  escritas à mão) em componentes; use os tokens do design system.
  Por quê: é a MAN-06 aplicada ao visual; tokens mantêm o tema consistente.
  Verificado por: revisão.

- **[FE-13]** Storybook só em projetos que são um design system ou uma biblioteca de
  componentes.
  Por quê: em aplicação comum, vira manutenção sem retorno.

## Estado

- **[FE-14] SEMPRE** gerencie dados vindos da API com TanStack Query. **NUNCA** busque dados com
  `useEffect` + `useState` espalhados pelos componentes.
  Por quê: cache, recarga, carregamento e erro resolvidos de forma consistente.
  Verificado por: revisão.

- **[FE-15] SEMPRE** mantenha o estado da interface local primeiro (`useState`), subindo para o
  componente pai só quando compartilhado, e para um store global só com justificativa.
  Por quê: estado global desnecessário acopla componentes sem relação.
  Verificado por: revisão.

- **[FE-16] NUNCA** armazene estado derivado: se um valor pode ser calculado a partir de outros,
  calcule-o, sem `useState` próprio nem `useEffect` para sincronizar.
  Por quê: estado duplicado sai de sincronia.
  Verificado por: revisão.

- **[FE-17] SEMPRE** trate os quatro estados de toda tela que carrega dados: carregando, erro,
  vazio e sucesso.
  Por quê: agentes quase sempre implementam só o sucesso.
  Verificado por: testes de componente.

- **[FE-18] SEMPRE** trate as regras de hooks como erro de lint, incluindo as dependências do
  `useEffect`.
  Por quê: dependência esquecida gera dados desatualizados e loops de renderização.
  Verificado por: `eslint-plugin-react-hooks`.

## Ajustes de limiares

- **Componentes (`.tsx`): até 80 linhas por função.** A lógica vai para hooks em arquivos `.ts`,
  que mantêm o limite de 40.

## Isenções sugeridas

- Arquivos de rotas e de configuração de providers: fora de cobertura e mutação.
- Componentes puramente visuais sem lógica: fora da mutação, com teste de renderização e axe.
