---
version: alpha
name: Tech Atlas
description: Directory app for the Sinaloa tech ecosystem. Calm neutral surfaces, one green accent, Geist for the product and Space Mono only in the footer.
---

# Tech Atlas

## Overview

Tech Atlas is a directory app, not a landing page. It should feel like a calm tool: dense enough to scan, quiet enough that the green accent is the only loud color. Dark is the designed look; the site follows the system theme and light is first-class.

The shell is a fixed sidebar on large screens. The content column holds the page. A sticky top bar exists only below the `lg` breakpoint, where the sidebar is a drawer.

The footer is settled: dark sheet, Space Mono tagline, compact watermark. Keep the Sinaloa map.

References, and what to take from each:

| Reference                                     | Take                                                                                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| https://toolhub.framer.website/               | Sidebar app shell, calm hero, full-width search, compact cards, neutral surfaces. Color only in the accent, icons and status. |
| https://uplink27.framer.website/              | Hairline grids, lowercase mono metadata, schedule rows, one accent.                                                           |
| https://numerical-patterns-352964.framer.app/ | Tight heavy headlines, pill CTAs, mono micro labels.                                                                          |
| https://confer.framer.website/                | Dark and green mood only. Do not copy its imagery.                                                                            |

## Colors

One accent: Atlas green. Everything else is a warm neutral. Entry types, news categories and job labels stay neutral. Green is for actions, the active nav icon, title icons and status. The selected sidebar row uses the elevated surface; only its icon turns green. Explore and category rows share that treatment.

Small text must clear 4.5:1 on `background` and `card` in both themes. Tokens live in `src/styles/globals.css` and map to Tailwind utilities (`bg-background`, `bg-card`, `text-primary`, `text-accent`).

```yaml
colors:
  accent: '#7dd181'
  on-accent: '#0a120c'
  light:
    background: '#f6f6f3'
    card: '#ffffff'
    elevated: '#efefeb'
    border: '#e4e3de'
    input-border: '#85857f'
    primary: '#121212'
    secondary: '#4b4b47'
    muted: '#6d6d68'
    accent: '#2a7238'
    accent-hover: '#1f5a2b'
    on-accent: '#ffffff'
    grid-line: 'rgba(120, 120, 120, 0.22)'
  dark:
    background: '#111111'
    card: '#1a1a1a'
    elevated: '#222222'
    border: '#2a2a2a'
    input-border: '#74746f'
    primary: '#f5f5f2'
    secondary: '#a9a9a4'
    muted: '#8a8a85'
    accent: '#7dd181'
    accent-hover: '#6bbf6f'
    on-accent: '#0a120c'
    grid-line: 'rgba(63, 63, 70, 0.22)'
```

## Typography

`html` is `15px`, so `1rem` is 15px. Geist (`--font-sans`, and `--font-display` so older utilities match) carries body and every heading. Geist Mono (`--font-mono`) is for metadata, counts, dates and breadcrumbs: lowercase, `text-xs`, `text-muted`. Space Mono (`--font-footer`) is the footer only.

Headlines are `font-semibold` or `font-bold`, `tracking-[-0.035em]`, `leading-[1.05]`.

| Role          | Classes                            |
| ------------- | ---------------------------------- |
| Home h1       | `text-5xl md:text-6xl lg:text-7xl` |
| Page h1       | `text-4xl md:text-5xl`             |
| Section title | `text-2xl md:text-[1.75rem]`       |
| Card title    | `text-base font-semibold`          |
| Body          | `text-[15px]` or `text-base`       |

```yaml
typography:
  body:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  h1:
    fontFamily: Geist
    fontSize: 45px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.035em
  page-title:
    fontFamily: Geist
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.035em
  section:
    fontFamily: Geist
    fontSize: 26px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.035em
  card-title:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.3
  meta:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
  footer:
    fontFamily: Space Mono
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.4
```

## Layout

Content sits in `SiteFrame`: gutters `px-4 md:px-8`, max width `1200px`. Sections stack with `mt-14 md:mt-20`. Inside a section, use 12–16px gaps.

**Large screens (`lg`, 64rem):** fixed sidebar, `w-64`, full height, `border-r`, `bg-background`, its own scroll. Order: wordmark, compact search, Explorar (Inicio, Directorio, Mapa, Eventos, Noticias, Comunidad), Categorías (one row per entry type: icon, label, count), then theme and account. Logged out, the account control is **Agrega tu perfil**. Logged in, it is the account row into the dashboard. There is no top bar. The content column is not pushed down by a second header.

**Below `lg`:** no sidebar. A sticky `h-14` bar holds the menu, the wordmark and a search icon. The menu opens a drawer with the same nav and the same account control, without a second search field.

The jobs board is not in the sidebar, footer, 404 or dashboard. Existing `/empleos` URLs still resolve. Do not add new links to them.

```yaml
spacing:
  gutter: 1rem
  gutter-lg: 2rem
  section: 3.5rem
  section-lg: 5rem
  sidebar: 16rem
  content: 1200px
  topbar: 3.5rem
```

## Elevation & Depth

Surfaces step by fill, not by shadow. Page is `background`, panels and cards are `card`, hover and inputs are `elevated`. Shadows are only for menus and dialogs (`shadow-xl`). No glows and no gradients behind text. The only background pattern is the hairline grid (`MatrixBackground`).

## Shapes

Cards and panels are `rounded-2xl`. Icon and logo tiles, and inputs, are `rounded-xl` (the token is 14px). Badges are `rounded-md`. Buttons, chips and the directory category pills are `rounded-full`.

```yaml
rounded:
  xs: 4px
  sm: 8px
  md: 6px
  lg: 14px
  xl: 14px
  2xl: 18px
  full: 9999px
```

## Motion & Micro-interaction

Motion is color, border and small shifts. `Reveal` and `Stagger` stay. The drawer is the only timed entrance. Honor reduced motion where those helpers already do.

```yaml
motion:
  drawer:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

UI copy is Spanish (es-MX), with accents. Mono labels and metadata are lowercase. Do not put numbered slash eyebrows above titles (`01 / directorio`, `agenda / próximos`). A count such as `(20) perfiles` may sit in the page header label. Wizard progress reads `paso N de N`.

## Components

**Button.** Pills from `buttonVariants`. `primary` is the neutral high-emphasis pill (`bg-primary text-background`). `accent` is the green CTA. `secondary` is `bg-elevated`. Also `outline`, `ghost` and `danger`. An optional round arrow chip sits at the end of a pill.

**SectionHeader.** Sans title with an optional accent icon tile (`size-9 rounded-lg bg-accent/12 text-accent`), a muted description, and an optional `Ver todo →` link. Do not add a slash label above it.

**PageHeader.** Breadcrumb, then a `rounded-2xl` card: optional mono label, h1 with the accent icon inline (`size-12 md:size-14 rounded-xl`), muted description, optional actions.

**Sidebar search.** Compact field under the wordmark. It lists directory matches as you type (logo or type icon, name, type badge). On a listing page the same keystrokes also filter that listing.

**Directory filter.** One `rounded-2xl` card. Search on top, borderless inside the card. Category pills wrap onto as many rows as the width needs (`flex-wrap`, `gap-y-2`). Municipio, sector and Limpiar wrap on the row under the pills. Do not put the pills in a hidden horizontal scroller. The open menu must stay inside the viewport.

**Entry card.** Logo tile `rounded-xl`, name, two-line description, mono place, neutral type badge. The whole card is the link.

**Badge.** Small `rounded-md` chip, `text-[11px]`, neutral fill. Accent is for status only.

**Schedule row.** Mono time, sans title, meta on the right. Hairline separators, hover `bg-card`.

**Hero.** Wordmark (`AtlasLogo`), not the square app icon. Tight headline, muted subtitle, pill CTAs, then the directory search.

```yaml
components:
  button:
    rounded: '{rounded.full}'
  card:
    rounded: '{rounded.2xl}'
  icon-tile:
    rounded: '{rounded.lg}'
  badge:
    rounded: '{rounded.md}'
```

## Do's and Don'ts

Do keep one green accent and neutral category icons. Do wrap the directory filters so every label stays readable from a phone up to a wide desktop. Do put search and **Agrega tu perfil** in the sidebar on large screens. Do use an accent icon tile on section and page titles.

Don't add a desktop top bar with search and a CTA. It repeats the sidebar and costs a row on every page. Don't clip filter chips in an overflow row. Don't reintroduce `01 / directorio` eyebrows. Don't color each entry type. Don't link the jobs board from the shell, footer, 404 or dashboard.
