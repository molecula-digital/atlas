# Atlas design system v3

The site is a **directory app**, not a landing page. It follows four
references, with toolhub as the primary one:

| Reference | What Atlas takes from it |
| --- | --- |
| https://toolhub.framer.website/ (primary) | App shell: a fixed left sidebar with every category, a slim top bar, a calm hero (icon + big tight sans title + muted subtitle + pill buttons), a full-width search field, compact list cards (app-icon tile + name + two-line description + small colored badge), a photo + newsletter community card. Neutral near-black surfaces; color only in icons and badges. |
| https://uplink27.framer.website/ | Hairline-ruled grids (1px borders between cells), small lowercase mono metadata (`08-09 october / lisbon`), section labels with a slash (`lineup/`), schedule rows (time · title · meta) with hover highlight, one loud accent. |
| https://numerical-patterns-352964.framer.app/ | Mono uppercase-free micro labels with numbers (`(01) eventos`), pill CTAs with a round arrow chip, countdown-like number boxes, tight heavy headlines. |
| https://confer.framer.website/ | Dark + green glow mood only. Do not copy its imagery. |

The **footer is final** and must keep its current look (dark sheet, Space Mono
tagline, watermark). Keep the **Sinaloa map** (`HeroMap`).

## Principles

1. Dark first by design, but the site follows the system theme by default;
   light is fully supported and first-class.
2. Calm surfaces, strong type. Big tight sans headlines, small mono metadata,
   everything else quiet. No glows, no gradients behind text, no terminal
   effects. The only background pattern is the hairline grid
   (`MatrixBackground`); keep decorative mosaics out of page sections.
3. Density like an app: compact cards in grids, lists and rows, consistent
   12–16px gaps, generous section spacing (56–80px between sections).
4. One accent: Atlas green. Entry-type colors appear only on icons and badges.
5. Subtle motion only (existing `Reveal`/`Stagger`, hover color/border changes).

## Theme tokens (`src/styles/globals.css`)

Tailwind v4 `@theme` tokens keep their names, so existing utilities keep
working (`bg-background`, `bg-card`, `bg-elevated`, `border-border`,
`text-primary`, `text-secondary`, `text-muted`, `text-accent`,
`text-accent-foreground`).

| Token | Dark | Light |
| --- | --- | --- |
| background | `#111111` | `#f6f6f3` |
| card (surface) | `#1a1a1a` | `#ffffff` |
| elevated (hover/inputs) | `#222222` | `#efefeb` |
| border | `#2a2a2a` | `#e4e3de` |
| input-border | `#74746f` | `#85857f` |
| primary (text) | `#f5f5f2` | `#121212` |
| secondary (text) | `#a9a9a4` | `#4b4b47` |
| muted (text) | `#8a8a85` | `#6d6d68` |
| accent | `#7dd181` | `#2a7238` |
| accent-hover | `#6bbf6f` | `#1f5a2b` |
| accent-foreground | `#0a120c` | `#ffffff` |
| grid-line | `rgba(63,63,70,.22)` | `rgba(120,120,120,.22)` |

Small text must pass 4.5:1 on background and card in both themes.

## Typography

- **Sans (body and all headings):** Geist (`next/font/google`), variable
  `--font-sans`. Headings use `font-semibold` or `font-bold` with tight
  tracking (`tracking-[-0.035em]`) and `leading-[1.05]`.
- **Mono (metadata, labels, counts, dates):** Geist Mono, `--font-mono`.
  Lowercase, `text-xs`, `text-muted`.
- `--font-display` now points to Geist too (so legacy `font-display`
  utilities render the new face). The **footer keeps Space Mono** through its
  own `--font-footer` variable.
- Scale: home h1 `text-5xl md:text-6xl lg:text-7xl`; page h1
  `text-4xl md:text-5xl`; section title `text-2xl md:text-[1.75rem]`
  semibold; card title `text-base font-semibold`; body `text-[15px]`/`text-base`.

## Shape and spacing

- Radius: cards and panels `rounded-2xl`; icon/logo tiles `rounded-xl`;
  buttons and chips `rounded-full`; inputs `rounded-xl`.
- Cards: `bg-card border border-border`, hover `hover:bg-elevated` or
  `hover:border-[color]`; no shadows except dialogs/menus.
- Section spacing: `mt-14 md:mt-20` between top-level sections.

## App shell

- **lg and up:** a fixed left sidebar (`w-64`, full height, `border-r`,
  `bg-background`, sticky/fixed, own scroll). Top: Atlas logo. Groups:
  *Explorar* (Inicio, Directorio, Mapa, Eventos, Noticias, Empleos, Comunidad)
  and *Categorías* (one row per entry type: icon + label + count, active state
  `bg-elevated text-primary`). Bottom: theme toggle and account
  (Crear cuenta / dashboard).
- **Content column:** slim top bar (`h-14`): transparent and scrolling with
  the page on lg; sticky with `bg-background/80`, backdrop blur and
  `border-b` below lg so the menu button stays reachable. A search field and
  the main CTA (`Agrega tu perfil`) sit on the right. Main content max width
  `1200px`, padding `px-4 md:px-8`.
- **Below lg:** no sidebar; the top bar shows the logo and a menu button that
  opens a drawer with the same sidebar content.
- The footer sits at the bottom of the content column.

## Components (shared)

- **Button** (`buttonVariants`): pills. `primary` = `bg-primary
  text-background` (light pill on dark, like toolhub "Submit tool");
  `accent` = green fill for the main CTA; `secondary` = `bg-elevated
  text-primary`; `ghost`; `outline`. Optional round arrow chip at the end
  (offset reference).
- **SectionHeader:** title (sans semibold) + optional mono label (`01 /
  eventos` style) + optional right link (`Ver todo →`).
- **PageHeader:** breadcrumb (mono, small) + optional icon tile + h1 + muted
  description + optional actions row. Replaces `PageHero`.
- **ListCard** (entries everywhere): 56px logo tile `rounded-xl` on the left,
  name `font-semibold`, two-line description `text-secondary`, mono meta
  (`culiacán`), a small type badge top-right. Whole card is the link.
- **Badge:** small `rounded-md` chip, `text-[11px]`, tinted background from
  the entry type or tone.
- **SearchField:** full-width `rounded-xl` input with a search icon on the
  right, `bg-card border-border`; form controls inside cards use
  `bg-background border-input-border`.
- **Schedule row** (events lists): mono date/time column, title in large
  sans, meta (place, type) on the right; rows separated by hairlines,
  hover `bg-card`.
- **Hairline grid** (stats, metadata): cells separated by 1px borders inside
  a `rounded-2xl border` container.

## Copy and language

All UI copy stays in Spanish (es-MX) with correct accents. Section labels and
metadata are lowercase mono. Keep every analytics call, link target, route,
data fetch, SEO metadata and JSON-LD exactly as they are.
