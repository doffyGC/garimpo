---
name: Garimpo
description: Monitoramento de licitações do PNCP, com triagem densa e aderência por produto.
colors:
  ink: "#1f2328"
  ink-secondary: "#5c6166"
  ink-tertiary: "#6f757b"
  paper: "#ffffff"
  sidebar-paper: "#f7f7f6"
  hover-wash: "#f0f0ee"
  active-wash: "#e9e9e6"
  subtle-wash: "#fafaf9"
  hairline: "#e7e7e4"
  hairline-strong: "#d3d3cf"
  action-blue: "#2563eb"
  action-blue-hover: "#1d4fd7"
  action-blue-soft: "#eef3fe"
  action-blue-text: "#1d4ed8"
  keyboard-cursor: "#f1f5fd"
  match-highlight: "#fff2b8"
  interest-green: "#1f7a4d"
  interest-green-soft: "#ebf6f0"
  caution-amber: "#9a4a06"
  caution-amber-soft: "#fdf4e6"
  caution-amber-line: "#f0d2a4"
  slow-amber-dot: "#d98a1e"
  alarm-red: "#c0262d"
  alarm-red-soft: "#fdeeee"
  seen-gray-dot: "#b9bcc0"
  toast-graphite: "#24272b"
  toast-link: "#9fbcff"
  nugget-gold: "#f2b632"
typography:
  headline:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "28px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.015em"
    fontFeature: "'cv11', 'ss01'"
  title-lg:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "22px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.015em"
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
  label:
    fontFamily: "Inter Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  xs: "4px"
  md: "6px"
  pop: "8px"
  lg: "10px"
  pill: "10px"
spacing:
  hair: "2px"
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  page-x: "40px"
components:
  button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "5px 12px"
    height: "32px"
  button-hover:
    backgroundColor: "{colors.hover-wash}"
  button-primary:
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.paper}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "5px 12px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.action-blue-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.md}"
    padding: "5px 12px"
  button-danger-solid:
    backgroundColor: "{colors.alarm-red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "5px 12px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.md}"
    size: "30px"
  icon-button-interesting:
    backgroundColor: "{colors.interest-green-soft}"
    textColor: "{colors.interest-green}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
    height: "34px"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "5px 10px"
    height: "32px"
  nav-link-active:
    backgroundColor: "{colors.active-wash}"
  count-badge:
    backgroundColor: "{colors.action-blue-soft}"
    textColor: "{colors.action-blue-text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 7px"
  chip:
    backgroundColor: "{colors.hover-wash}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "1px 7px"
  toggle-selected:
    backgroundColor: "{colors.action-blue-soft}"
    textColor: "{colors.action-blue-text}"
    rounded: "{rounded.md}"
    padding: "4px 10px"
  banner-pncp:
    backgroundColor: "{colors.caution-amber-soft}"
    textColor: "{colors.caution-amber}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  toast:
    backgroundColor: "{colors.toast-graphite}"
    textColor: "#f4f4f3"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pop}"
    padding: "9px 10px 9px 14px"
  menu-pop:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.pop}"
    padding: "4px"
    width: "220px"
  dialog:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "22px"
    width: "440px"
  aside-panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "16px"
    width: "300px"
---

# Design System: Garimpo

## Overview

**Creative North Star: "A Mesa do Analista"**

Garimpo is the category's standard (sidebar, table, light ground) executed at Notion's level of finish: calm, legible, and forgiving to a first-time user, yet dense enough for someone who triages all day. Nothing performs. The interface is white paper, near-black ink, warm-neutral grays, and one blue that means "act here" or "this is new". Numbers live in sentences and table cells, never in metric cards.

Density comes from a single results table rather than stacked panels: each row carries the object, the agency, and a one-line explanation of why it matched, so the analyst decides without opening the record. Depth is almost absent. Hairline 1px borders and gray washes do the structuring; shadows exist only on things that float above the page (menus, dialogs, toasts, the mobile drawer).

The system rejects metric cards as structure, loud status pills, and a spreadsheet-like grid. Status is a colored dot plus a word.

**Key Characteristics:**
- One accent (action blue) for action, selection, focus and "nova"; everything else is neutral or semantic.
- Inter Variable everywhere, with tabular numerals for dates, values and counts.
- Hairline borders and gray washes instead of cards and shadows.
- Status as dot + text; deadline urgency as text color, not as badges.
- Full keyboard triage on the results table (j/k, i, d, Enter) with undo on every mark.
- Portuguese (Brazil), direct and close: "Tudo triado por aqui", "Licitação descartada." + Desfazer.

## Colors

A near-monochrome warm-neutral palette with one working blue and a small, strictly semantic set of green, amber and red.

### Primary
- **Action Blue** (`action-blue`): primary buttons, focus outline (2px, 2px offset), focused-input ring (3px at 18% alpha), the "nova" status dot, unread notification dot, checkbox accent. Its hover is **Action Blue Deep** (`action-blue-hover`).
- **Action Blue Soft / Text** (`action-blue-soft`, `action-blue-text`): the count badge for new items, selected toggles (UF, modalidade), and links. Link text always uses the text variant for AA contrast on white.
- **Keyboard Cursor Wash** (`keyboard-cursor`): background of the row under the keyboard cursor, paired with an inset 1px ring (`#c6d5f6`).

### Secondary (semantic only)
- **Interest Green** (`interest-green`, `interest-green-soft`): "interessante" dot, pressed star button, "combina" item tag, PNCP "normal" dot.
- **Caution Amber** (`caution-amber`, `caution-amber-soft`, `caution-amber-line`): PNCP unstable banner, "proxima" deadline text, pending invites. **Slow Amber Dot** (`slow-amber-dot`) is the PNCP "lento" dot.
- **Alarm Red** (`alarm-red`, `alarm-red-soft`): critical deadline text, PNCP "fora do ar" dot, destructive actions, form errors.

### Neutral
- **Ink** (`ink`): body text, headings, active tab underline, the logo tile.
- **Ink Secondary** (`ink-secondary`): metadata, table headers, help text, agency names, the "Porque" line.
- **Ink Tertiary** (`ink-tertiary`): closed deadlines, paused garimpos, search icon.
- **Paper** (`paper`) for the main canvas; **Sidebar Paper** (`sidebar-paper`) for the sidebar and auth background.
- **Hover / Active / Subtle Washes** (`hover-wash`, `active-wash`, `subtle-wash`): hover, current nav item, table row hover. Washes, not borders, signal state.
- **Hairline** (`hairline`) for every divider and table rule; **Hairline Strong** (`hairline-strong`) for control borders (buttons, inputs, toggles, kbd).
- **Seen Gray Dot** (`seen-gray-dot`): the "vista" dot, and the 1.5px ring of the hollow "descartada" dot.
- **Match Highlight** (`match-highlight`): the `<mark>` behind matched terms, in the Porque line and in item descriptions.
- **Toast Graphite** (`toast-graphite`) with **Toast Link** (`toast-link`): the one dark surface, reserved for the toast.
- **Nugget Gold** (`nugget-gold`): the nugget in the logo mark only. Not a UI color.

### Named Rules
**The One Blue Rule.** Blue means action, focus, selection or "nova". It never decorates, never fills a header, never colors a chart.

**The Semantic Only Rule.** Green, amber and red appear only to carry a state (interest, PNCP health, deadline urgency, danger). There is no secondary brand color.

## Typography

**Display Font:** none; the system has no display tier.
**Body Font:** Inter Variable (self-hosted via `@fontsource-variable/inter`), with system-ui, -apple-system, Segoe UI fallback.

**Character:** One variable family at intermediate weights (450, 550, 650) for fine hierarchy without size jumps. Character variants `cv11` and `ss01` are on globally. Headings use -0.015em tracking and `text-wrap: balance`.

### Hierarchy
- **Headline** (650, 28px, 1.2; 24px under 860px): page titles, such as the garimpo name.
- **Title Large** (650, 22px, 1.2, -0.02em): auth card titles and the big deadline in the detail aside.
- **Title** (600, 16px): section headings, empty-state titles, dialog titles.
- **Body** (400, 14px, 1.5): default text, nav links, inputs, the results object line (550; 650 when the row is "nova", 450 when discarded). The lede is capped at 70ch and the object line at 62ch.
- **Body Small** (13px): buttons (550), tabs (500), table cells, banner, menus, form labels (550).
- **Label** (12px): table headers (500, secondary ink), count badges (600), sidebar section heading (550), the Porque line, cell sub-lines, hints. Sentence case, never uppercase, never tracked.

### Named Rules
**The Tabular Figures Rule.** Every date, currency value and count uses `font-variant-numeric: tabular-nums`, so columns of numbers align.

**The Weight Not Size Rule.** Row state is expressed by weight (650 nova, 550 normal, 450 descartada), not by size or color badges.

## Layout

Two-column shell: a sticky sidebar (248px, full viewport height, own scroll) and a main column. Pages cap at 1180px with 32px/40px/64px padding (top/sides/bottom); forms and narrow pages cap at 760px. Detail pages use a 1fr + 300px grid with a 40px gap and a sticky aside (top 24px).

Spacing rhythm is small and even: 4, 8, 12, 16, 24, 32px, with 2px for tight icon groups. Table cells pad 12px 10px; list rows 14px 4px. Form sections are a 220px label column beside the fields, 28px vertical padding, separated by hairlines.

**Responsive behavior:**
- **At 1100px or below:** the detail grid collapses to one column with the aside moved above the content (static, not sticky). The results table drops the UF and Modalidade columns and shows them as a sub-line under the object; the remaining columns narrow (prazo 112, valor 104, status 92, ações 68) and headers wrap.
- **At 860px or below:** the sidebar becomes an off-canvas drawer (min(300px, 86vw), slides in over 240ms with the ease-out curve, 25% black scrim), and a sticky 52px top bar appears. Page padding drops to 20px/16px. The results table becomes a list: the object spans the row, then deadline, value, status and actions share one line. Page header stacks, form sections and two-column rows go single-column, tabs wrap, keyboard hints hide.

## Elevation & Depth

Flat by default. Structure comes from 1px hairlines and gray washes. One shadow, **Pop**, is used for everything that floats; the auth form carries a near-invisible 1px lift.

### Shadow Vocabulary
- **Pop** (`0 1px 2px rgb(15 15 15 / 6%), 0 8px 24px rgb(15 15 15 / 10%)`): menus, dialogs, toast, and the mobile drawer.
- **Resting Lift** (`0 1px 2px rgb(15 15 15 / 4%)`): the auth form card only.

### Named Rules
**The Float-Only Shadow Rule.** A surface gets a shadow only if it sits above the page (popover, dialog, toast, drawer). Panels, tables, banners and lists stay flat.

## Shapes

Gentle, uniform corners. Controls and nav items use 6px; floating menus and the toast 8px; containers that hold a group (dialog, auth form, detail aside) 10px. Small inline things (chips, tags, kbd, mark, focus outline) use 2–4px. Count badges are fully rounded at their 18px height. Status dots are 8px circles; "descartada" is a hollow ring. Keycaps (`kbd`) have a 2px bottom border to read as physical keys.

## Components

### Buttons
Quiet and compact.
- **Shape:** 6px radius, min-height 32px (40px for the large auth variant), 13px at weight 550, icon gap 6px.
- **Default:** white with a strong-hairline border; hover fills with the hover wash. Transitions are 120ms on background and border.
- **Primary:** action blue fill, white text; hover deepens. One primary per view.
- **Ghost:** transparent, secondary ink; hover wash + ink.
- **Danger:** red text on default; hover gets the soft red fill. **Danger Solid** (red fill) is reserved for the confirming button inside a destructive dialog.
- **Icon button:** 30px square, transparent, secondary ink, hover active wash. Pressed star turns green on the soft green fill; pressed discard turns ink on the active wash.

### Results Table (signature)
The center of the product. Fixed layout, no vertical rules, no zebra striping, hairline between rows, 12px 10px cells, 13px text.
- **Object cell:** the object as a 14px link, the agency as a 12px secondary sub-line, then the Porque line.
- **Prazo:** relative text ("Em 2 dias") in 550, colored by urgency (critica red, proxima amber, encerrada tertiary at 450), with the absolute date beneath in tabular figures.
- **Valor:** right-aligned, tabular, compact ("R$ 1,2 mi").
- **Actions:** star (interessante) and X (descartar) icon buttons, right-aligned.
- **States:** row hover uses the subtle wash; the keyboard cursor row uses the cursor wash and inset blue ring. A row leaving the current tab fades and slides 12px right over 200ms.

### Porque line and Destacar
Every result explains its match: "Combinou com `notebook`, `monitor` · 2 de 3 itens", 12px secondary ink, matched terms in the yellow match highlight (2px radius, 0 2px padding). In the detail page, Destacar applies the same highlight to matching terms inside item descriptions, accent-insensitive.

### StatusLabel
An 8px dot plus the word, 13px, 7px gap. Nova: blue. Interessante: green. Vista: gray. Descartada: hollow gray ring. Never a filled pill.

### Tabs
Text tabs on a hairline baseline: 13px weight 500, secondary ink; the selected tab turns ink with a 2px ink underline. Each tab carries a count badge; only the "Novas" count is blue, and only when non-zero; the rest are muted.

### Count Badge
12px weight 600 tabular, blue text on blue soft, 18px tall, fully rounded. The muted variant is secondary ink on transparent. Used in the sidebar and in tabs.

### Inputs / Fields
- **Style:** white, strong-hairline border, 6px radius, min-height 34px, 14px text, placeholder `#8a9096`.
- **Hover:** border darkens to `#b9b9b4`.
- **Focus:** border turns blue with a 3px blue ring at 18% alpha (no outline).
- **Error:** red border; message in 12px red below. Help text 12px secondary.
- **Labels:** 13px weight 550 above the control, 6px gap.

### TagInput
Looks like an input (same border, radius, focus ring) holding gray tags (13px, 4px radius) with an 18px remove button. Enter or comma commits; Backspace on empty removes the last. The excluded-terms variant strikes the tag through.

### Toggles and Chips
Toggles (UF, modalidade) are 6px-radius bordered chips; selected becomes blue soft with blue text at 550. Read-only chips in lists are 12px on the hover wash, 4px radius; excluded terms are struck through.

### PNCP Status
- **Banner:** amber soft fill, amber line border, amber text, 6px radius, warning icon; leads with a bold verdict ("PNCP lento.") then the message and last sync time. Shown only when PNCP is not normal.
- **Sidebar footer:** a status dot plus "PNCP normal / lento / fora do ar" and "Sincronizado há …" in 12px secondary.

### Toasts with Undo
A single graphite toast centered 24px above the bottom, 8px radius, Pop shadow, 13px light text, rising 8px into place over 260ms. Every triage mark produces one ("Licitação descartada.") with a **Desfazer** button in light blue. Auto-dismisses after 5s; a new toast replaces the old one. Announced via `aria-live="polite"`.

### Menus and Dialogs
- **Menu:** opened from an icon button; a 220px-min white popover, 4px inner padding, 8px radius, hairline border, Pop shadow. Items are 13px with optional 12px secondary sub-line, 5px radius, hover wash. Escape and outside click close it.
- **Dialog:** native `<dialog>`, max 440px, 22px padding, 10px radius, Pop shadow, 28% black backdrop. Title 16px/600, explanation 13px secondary, then the form.

### Navigation (Sidebar)
Sidebar paper with a right hairline. Brand row (26px logo tile, "Garimpo" at 15px/650, company name 12px). Nav links are 32px tall, 16px icons in secondary ink, 6px radius; hover wash, active item gets the active wash and weight 550. A "Garimpos" group lists each garimpo with its new-count badge; paused ones show tertiary text and a pause icon. Footer holds PNCP status, the demo-data note, and the user row.

### Keyboard Triage
On the results page: **j / ↓** next row, **k / ↑** previous, **i** toggle interessante, **d** toggle descartada, **Enter** open the detail. Arrow keys and Enter act only when focus is on the page body; shortcuts never fire inside inputs or with modifier keys; i/d act only after keyboard mode has started. The cursor row scrolls into view. The toolbar shows the shortcuts as keycaps (hidden on mobile), and every icon button's title names its key.

### Empty, Loading, Error
Empty states are centered text: a 16px/600 title in a direct voice ("Tudo triado por aqui"), a 46ch explanation, and at most one default button. Loading uses shimmering 12px skeleton bars in row rhythm. Errors use a soft red box with the message and a next step.

## Do's and Don'ts

### Do:
- **Do** keep blue for action, focus, selection and "nova" only (The One Blue Rule).
- **Do** show status as an 8px dot plus a word, and deadline urgency as text color on the relative deadline.
- **Do** explain every result with the Porque line and highlight matched terms with the yellow mark.
- **Do** use tabular figures for every date, value and count.
- **Do** structure with 1px hairlines and gray washes; give a shadow only to floating surfaces.
- **Do** pair every triage action with a toast that offers Desfazer.
- **Do** keep shortcuts working (j/k/i/d/Enter) and label icon buttons with their key in the title.
- **Do** write in Brazilian Portuguese, direct and close, in sentence case: "3 novas de 6 encontradas."

### Don't:
- **Don't** use metric or KPI cards as page structure; counts belong in the lede line, tabs and sidebar.
- **Don't** use filled, saturated status pills or colored row backgrounds for status.
- **Don't** add zebra striping or vertical grid lines to tables; it should never look like a spreadsheet.
- **Don't** use colored side stripes (thick left borders) on rows, cards, banners or alerts.
- **Don't** put small uppercase or tracked eyebrow labels above headings.
- **Don't** introduce a second accent color or use the logo's gold in the UI.
- **Don't** add shadows to panels, tables, banners or list rows.
