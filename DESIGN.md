---
name: Garimpo
description: Monitoramento de licitações do PNCP, com triagem densa e aderência por produto.
colors:
  areia: "#f7f5ef"
  areia-funda: "#efeadd"
  surface: "#ffffff"
  surface-2: "#fbfaf6"
  hover: "#efebe1"
  active: "#e7e1d3"
  border: "#e3ddd0"
  border-strong: "#cdc5b3"
  ink: "#172120"
  text-2: "#56605c"
  text-3: "#636b67"
  petroleo: "#145c55"
  petroleo-hover: "#0e4842"
  petroleo-soft: "#e2eeeb"
  petroleo-line: "#b9d3cd"
  petroleo-text: "#0f554e"
  side-bg: "#0f2c29"
  side-text: "#e8eee9"
  side-text-2: "#a7bcb6"
  ouro: "#d6a024"
  ouro-claro: "#f5e2a8"
  ouro-soft: "#fbf1d3"
  ouro-line: "#e8c870"
  ouro-text: "#7f5a06"
  ouro-on-dark: "#ecc35f"
  ouro-ink: "#241a02"
  terra: "#b23c1c"
  barro: "#7a4a33"
  warn-soft: "#fbf0dc"
  warn-line: "#ecd3a3"
  warn-text: "#7a4a06"
  danger: "#b42318"
  danger-soft: "#fceeec"
  status-ok: "#4fbf7f"
  status-vista: "#b8b2a3"
  status-lento: "#e3a33a"
  status-fora: "#e5604a"
typography:
  display:
    fontFamily: "Schibsted Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 650
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Schibsted Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  numeral-lg:
    fontFamily: "Schibsted Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  numeral:
    fontFamily: "Schibsted Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  body-lg:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'cv11', 'ss01'"
  body:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'cv11', 'ss01'"
  body-sm:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'cv11', 'ss01'"
  label:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "'cv11', 'ss01'"
  data:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "'cv11', 'ss01', 'tnum'"
rounded:
  xs: "3px"
  sm: "4px"
  md: "6px"
  menu: "8px"
  lg: "10px"
  full: "9999px"
spacing:
  2xs: "4px"
  xs: "6px"
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "22px"
  2xl: "36px"
  page-x: "44px"
components:
  button-primary:
    backgroundColor: "{colors.petroleo}"
    textColor: "{colors.surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "5px 13px"
    height: "34px"
  button-primary-hover:
    backgroundColor: "{colors.petroleo-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "5px 13px"
    height: "34px"
  button-secondary-hover:
    backgroundColor: "{colors.hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.petroleo-text}"
    rounded: "{rounded.md}"
    padding: "5px 13px"
  button-ghost-hover:
    backgroundColor: "{colors.petroleo-soft}"
  button-danger-solid:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "5px 13px"
  triage-interessa:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-2}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "30px"
  triage-interessa-hover:
    backgroundColor: "{colors.petroleo-soft}"
    textColor: "{colors.petroleo-text}"
  triage-interessa-pressed:
    backgroundColor: "{colors.petroleo}"
    textColor: "{colors.surface}"
  triage-descarta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-2}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "30px"
  triage-descarta-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.ink}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
    height: "36px"
  tag-termo:
    backgroundColor: "{colors.ouro-soft}"
    textColor: "{colors.ouro-text}"
    rounded: "{rounded.sm}"
    padding: "0 2px 0 7px"
  tag-excluido:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.sm}"
    padding: "0 2px 0 7px"
  mark-termo:
    backgroundColor: "{colors.ouro-claro}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "0 2px"
  count-pepita:
    backgroundColor: "{colors.ouro}"
    textColor: "{colors.ouro-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 7px"
    height: "19px"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.side-text}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
    height: "34px"
  nav-link-active:
    backgroundColor: "rgb(255 255 255 / 11%)"
    textColor: "{colors.side-text}"
  verdict-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "18px 20px"
  urgent-band:
    backgroundColor: "{colors.areia-funda}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "18px 20px 6px"
  editor-preview:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "18px"
    width: "340px"
  toast:
    backgroundColor: "{colors.side-bg}"
    textColor: "{colors.side-text}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.menu}"
    padding: "10px 10px 10px 16px"
---

# Design System: Garimpo

## Overview

**Creative North Star: "Garimpo sóbrio"**

Garimpo is sifting thousands of PNCP notices to find what is worth gold, built as a sober work tool. The analyst spends the whole day here, so almost everything is calm: a light sand workspace, white working surfaces with sand hairlines, a dark petroleum-green sidebar, and petroleum for every action and selection. Gold appears in exactly one situation: where the product delivers value, i.e. what matched. A screen read from across the room should show gold only on matched terms, matched items, and counts of new matches.

Density is high but legible: lists and tables with 14px Inter body, tabular figures for every date, value and count, and Schibsted Grotesk (the newspaper and diário-oficial grotesque, where editais are published) for headings and the big numerals the eye hunts for, chiefly the deadline countdown. Every screen is shaped by triage: decide, then move on. Hoje leads with what closes soon; the detail page opens on a verdict; the editor shows live what a garimpo would find.

The world replaced an earlier white-gray-one-blue SaaS look that the user found bland and unintuitive. It refuses that look, metric-card dashboards, and mining ornament. The metaphor lives in the words ("Nada novo na peneira", "Peneira limpa") and in one signature, the pepitas meter, not in decoration.

**Key Characteristics:**
- Sand workspace, white surfaces, petroleum sidebar and actions; gold only for matches.
- Schibsted Grotesk for headings and big numerals; Inter for UI and data with tabular figures.
- The pepitas meter: one grain per item, gold when the item matches.
- Deadline as a big number, colored terra at ≤3 days and barro at 4–7.
- Named triage buttons on every row, mirrored by j/k/i/d/Enter.
- Flat at rest; shadow only on floating layers.
- Portuguese, direct and close, like an experienced colleague.

## Colors

Three materials and one metal: sand to work on, petroleum to act with, gold for what was found, and two earth tones that only ever mean "deadline".

### Primary
- **Petróleo** (petroleo): primary buttons, the pressed Interessa state, selected toggles, active tab underline, focus ring, caret, checkbox accent, input focus border. Hover deepens to **Petróleo Fundo** (petroleo-hover). **Petróleo Claro** (petroleo-soft) washes the keyboard cursor row, ghost-button hover and the Interessa hover; **Petróleo Linha** (petroleo-line) outlines those washes. **Petróleo Texto** (petroleo-text) is the link and garimpo-reference color.
- **Petróleo Noturno** (side-bg): the sidebar, the mobile top bar, the auth background and the toast. Text on it is **Areia Clara** (side-text) and **Líquen** (side-text-2); white overlays at 6%, 9% and 11% give hover, hairline and active.

### Secondary
- **Ouro** (ouro): the gold grain of the pepitas meter, the count of new matches (count pepita, tab counts), the "nova" dot before an object line. Dark text on it is **Ouro Tinta** (ouro-ink).
- **Ouro Claro** (ouro-claro): the highlight behind a matched term (mark) wherever a term is shown in context.
- **Ouro Suave / Ouro Linha / Ouro Texto** (ouro-soft, ouro-line, ouro-text): the keyword tag in the editor and the big preview count. **Ouro Noturno** (ouro-on-dark) is gold on petroleum: the toast's Desfazer and the sidebar focus ring.

### Tertiary
- **Terra** (terra): critical deadline, ≤3 days. Countdown numerals and the "encerram em até 3 dias" sentence on Hoje. Nothing else.
- **Barro** (barro): near deadline, 4–7 days. Countdown numerals only.

### Neutral
- **Areia** (areia): page background. **Areia Funda** (areia-funda): the "Encerram nos próximos 7 dias" band, the one tinted region on Hoje.
- **Branco** (surface) and **Areia Branca** (surface-2): working surfaces, table header fill, row hover.
- **Hover / Active** (hover, active): neutral washes for secondary buttons, menus, icon buttons.
- **Borda / Borda Forte** (border, border-strong): hairlines between rows and around cards; input and secondary-button strokes.
- **Tinta** (ink), **Texto 2** (text-2), **Texto 3** (text-3): primary, secondary and tertiary text. Text 3 stays above AA on sand.
- **Status dots** (status-ok, status-vista, status-lento, status-fora): result status and PNCP health. Warning surfaces use warn-soft / warn-line / warn-text (the PNCP banner); errors use danger / danger-soft.

### Named Rules
**The Only-What-Matched Rule.** Gold marks only what matched a garimpo: matched terms, matched items (gold grains), and counts of new matches. Never a button, a heading, a border, a brand flourish or a "premium" highlight. If gold appears, a match must be under it.

**The Deadline Earth Rule.** Terra means ≤3 days to close, barro means 4–7 days. They are never used for errors (errors are danger red) or decoration.

**The Petroleum Acts Rule.** Every action, selection and focus is petroleum. There is no second action color.

## Typography

**Display Font:** Schibsted Grotesk Variable (with Inter Variable, system-ui)
**Body Font:** Inter Variable (with system-ui, -apple-system, Segoe UI), features cv11 and ss01

**Character:** a newspaper grotesque for the voice of the page and the numbers that decide, paired with a neutral workhorse for dense data. h1–h3 are always Schibsted with text-wrap: balance.

### Hierarchy
- **Display** (650, 36px, 1.1; 29px under 860px): the Hoje greeting only ("Boa tarde, Marina").
- **Headline** (650, 30px, 1.15; 25px under 860px): page titles and the licitação title on detail (max 34ch).
- **Title** (650, 19px): section headings (feed sections, detail sections); 16px for form-section and dialog headings; list titles in Schibsted 16px.
- **Numeral** (700, 21px, 1): the countdown in feed rows and tables; 17–18px in the preview list and on mobile.
- **Numeral Large** (700, 34px, 1; 28px under 860px): the verdict's deadline, value and aderência; 38px for the editor preview count.
- **Body** (400, 14px, 1.5): default UI text; object lines at 600, 650 when new. Lede at 16px, max 72ch.
- **Body Small** (13px): tables, buttons, meta lines.
- **Label** (600, 12px): verdict labels, table headers (550), sub-lines, the porque line. Sentence case, no tracking.

### Named Rules
**The Tabular Data Rule.** Every value, date, item number, quantity and count uses tabular figures (.num or font-variant-numeric: tabular-nums) so columns align.

**The Big Number Rule.** The number that decides (days left, value, matched items) is set in Schibsted at numeral size; its unit is small Inter beside it ("4 dias", "2 de 3 itens").

## Layout

App shell: a 252px sticky sidebar plus a main column; pages cap at 1200px (780px for narrow pages) with 36px / 44px / 72px padding. Rhythm is hairline-separated rows rather than boxes: feed rows are a four-column grid (64px countdown, flexible object, 112px value, triage) with 18px gaps and 16px vertical padding; sections sit 34–36px apart.

**Hoje.** Greeting, one sentence with counts (critical count in terra), the PNCP banner if unstable, then the sand band "Encerram nos próximos 7 dias" (sorted by deadline, garimpo named on each row), then one section per active garimpo with up to three new rows, a bateia mark, its gold count and "Abrir garimpo". No KPI tiles.

**Resultados.** Tabs by status with counts, toolbar (search, filters, keyboard hint), then a fixed-layout table: object (with nova dot, sub-line and porque line), UF, modalidade, prazo, valor, triage.

**Detalhe.** Breadcrumb, title, órgão line, then the verdict card, then items (matched first), then two columns: Dados and Arquivos.

**Editor.** Form sections (200px label column + fields) beside a 340px sticky preview, 40px gap.

**Breakpoints.**
- **≤1180px:** the editor preview drops below the form and stops being sticky.
- **≤1100px:** results table hides UF and modalidade (they move into the sub-line) and stacks the triage buttons; the verdict becomes three equal cells with actions on their own row; detail columns stack; feed rows put triage under the object.
- **≤860px:** the sidebar becomes an off-canvas drawer (min(300px, 86vw)) under a 54px petroleum top bar; page padding 22px / 16px; the verdict is two columns and not sticky; feed rows are countdown + object, with value and triage below; the results table becomes a list (object on top, prazo · valor · triage on one line); the keyboard hint is hidden.

## Elevation & Depth

Flat at rest. Depth comes from tonal layering: sand page, white surfaces, the deeper sand band, the dark petroleum sidebar. Shadows exist only on layers that float.

### Shadow Vocabulary
- **Pop** (`box-shadow: 0 1px 2px rgb(23 33 32 / 8%), 0 10px 28px rgb(23 33 32 / 14%)`): menus, dialogs, toast, the open mobile drawer.
- **Verdict hairline** (`box-shadow: 0 1px 2px rgb(23 33 32 / 5%)`): the sticky verdict card, so it reads above content scrolling under it.
- **Auth lift** (`box-shadow: 0 2px 4px rgb(0 0 0 / 12%), 0 18px 40px rgb(0 0 0 / 22%)`): the sign-in form on petroleum.

### Named Rules
**The Float-Only Shadow Rule.** If it does not float over other content, it has no shadow. Cards, rows and bands separate by tone and hairline.

## Shapes

Gently rounded, never pill-shaped buttons: 6px for buttons, inputs, toggles, nav links and the cursor row; 10px for the larger containers (verdict card, sand band, items table, editor preview, dialog); 8px for menus and the toast; 4px for chips, tags and kbd; 3px for the term highlight. Counts are 19px-high rounded pills. Lines are 1px hairlines; the only 2px line is the active tab underline. The one organic shape is the pepita grain: a 10px blob with irregular border-radius that varies every third grain, so a row of grains looks found, not manufactured.

## Components

### Buttons
- **Shape:** gently rounded (6px), 34px min height, 13px semibold label, optional 14–15px Lucide icon.
- **Primary:** petroleum fill, white text; hover deepens. One per view at most.
- **Secondary:** white with a strong sand stroke; hover sand wash.
- **Ghost:** transparent, petroleum text; hover petroleum-soft wash ("Ver no PNCP").
- **Danger / Danger solid:** red text or red fill, for destructive confirmations only.
- **Press:** translate 1px down on :active. Disabled at 55% opacity.

### Triage Buttons
The main action of every row, always named so beginners never need the shortcuts.
- **Interessa:** star icon + "Interessa", 30px, white with sand hairline, text-2. Hover: petroleum-soft wash, petroleum line and text. Pressed (aria-pressed): petroleum fill, white text, filled star, label becomes "Interessante".
- **Descartar:** X icon + "Descartar"; hover sand wash with ink text. When discarded the label becomes "Restaurar" with a rotate icon. A toast with "Desfazer" (gold on petroleum) follows each decision.
- In the verdict card they grow to 36px and 14px text.

### Pepitas Meter (signature)
One grain per item of the licitação, up to 10 (beyond that the gold share is scaled to 10). A grain is gold (with a faint inner highlight and a darker gold rim) when that item matches the garimpo, an empty sand-stroked ring when not. It appears in the porque line of every row, at 11px in the verdict's aderência cell, and as a per-row marker in the detail items table. It carries role="img" and an aria-label ("2 de 3 itens combinam").

### Porque Line
Under each object: the pepitas, then the matched terms each wrapped in a gold highlight, then "· **2 de 3** itens". It answers "why did this appear?" on every row. Matching follows one rule everywhere: a term must be a whole word, singular or plural ("computador" matches "computadores", not "microcomputador" or "computadorizada"), ignoring case and accents.

### Countdown (Contagem)
The deadline as a big Schibsted number with a small unit: "4 dias", or "Hoje". Ink by default, terra at ≤3 days, barro at 4–7, text-3 for "Encerrada", "Sem prazo" when absent. It is the leftmost column of every Hoje row and the first cell of the verdict.

### Verdict Card
The detail page starts with the decision. A white 10px card with a hairline, sticky at 12px from the top on desktop: Propostas até (large countdown + exact date), Valor estimado (large numeral, plus the value of matched items when smaller), Aderência a [garimpo] (large "2 de 3 itens" + pepitas), then triage buttons and "Ver no PNCP" right-aligned. Labels are 12px text-2 above each number.

### Hoje Sand Band
The "Encerram nos próximos 7 dias" section sits on areia-funda with 10px corners and 18px / 20px padding; row hairlines darken to match the sand and hover lightens rows with a 45% white wash. It is the only tinted region on Hoje and holds only rows that close within seven days.

### Editor Preview
"O que ele acharia agora": a white 10px panel beside the form, live (aria-live). It shows the count of open licitações that would match as a 38px gold-text numeral, then up to four rows (countdown + object + porque line with one term), "e mais N", and a note naming the data base. While refetching, the count fades to 55%. Empty states coach the next step ("Tente tirar um estado...").

### Inputs / Fields
- **Style:** white, 1px strong sand stroke, 6px, 36px high, 14px text; hover darkens the stroke.
- **Focus:** petroleum border plus a 3px petroleum ring at 16%.
- **Error:** danger border, 12px danger message below.
- **Tag input:** keyword tags in gold soft with gold line and gold text (they are the terms that will match); excluded terms in sand with strike-through. Enter or comma commits; Backspace removes the last.
- **Toggles:** 6px outlined chips that fill petroleum when checked (UFs, modalidades).

### Navigation
Petroleum sidebar: brand (logo + company), Hoje / Garimpos / Notificações / Equipe with 16px Lucide icons, then "Seus garimpos" with a bateia icon per garimpo and its gold count of new matches (paused garimpos dim with a "pausado" tag), and a footer with PNCP status dot, last sync, demo note and the user. Active link: 11% white overlay and semibold. Under 860px the sidebar becomes a drawer behind a petroleum top bar with a hamburger.

### Keyboard Triage
On the results table: j / ↓ next row, k / ↑ previous, i marks Interessa, d Descartar, Enter opens the detail. Keyboard mode paints the cursor row petroleum-soft with a petroleum-line inset outline; decided rows leave with a 200ms fade and 12px slide. Shortcuts only act when focus is on the page body, and the hint uses kbd keys (sand stroke, 2px bottom border).

### Status, Banner, Toast
Status is a dot plus label (nova gold, interessante green, vista sand, descartada hollow ring). The PNCP banner is a warm warning strip with a triangle icon and the last sync time. The toast is petroleum, bottom-center, with a gold Desfazer, 5s life.

## Do's and Don'ts

### Do:
- **Do** reserve gold (ouro and its tints) for matched terms, matched items and counts of new matches.
- **Do** show why every licitação appeared: pepitas, highlighted terms, "N de M itens".
- **Do** put the deadline first, as a big number, terra at ≤3 days and barro at 4–7.
- **Do** name the triage actions (Interessa, Descartar) on every row and mirror them with j/k/i/d/Enter.
- **Do** use tabular figures for every number, date and value.
- **Do** separate content with sand hairlines and tone; keep shadows for floating layers.
- **Do** write in Portuguese, direct and close: "Achamos 3 licitações novas", "Peneira limpa".

### Don't:
- **Don't** use gold outside matches: no gold buttons, headings, borders, badges for unrelated counts or brand accents.
- **Don't** add side-stripe borders (a thick colored left or right edge) to rows, cards or banners.
- **Don't** put eyebrow labels or uppercase kickers above headings.
- **Don't** build screens out of metric cards; numbers live in sentences, rows and the verdict.
- **Don't** add mining ornament (rock textures, nuggets as decoration, pickaxe illustrations); the metaphor is carried by words and the pepitas meter, and mining shapes stay limited to the logo and small monochrome wayfinding icons.
- **Don't** introduce a second action color or a blue.
- **Don't** use terra or barro for anything but deadlines.
