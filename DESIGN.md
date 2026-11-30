# Design: Poster

## Concept

A stack of typographic posters, one per section. Swiss / International Typographic Style layout (hard 12-column grid, drawn as hairlines down every gutter) with brutalist scale and scroll-driven type. Every poster has one giant word or number, and a plain caption block that reads in a few seconds.

## Colour

Tokens live in `app/globals.css`. Three inks, plus at most one surprise colour per poster.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--paper` | `#f4f1ea` | Light posters, text on black | 17.5:1 with ink |
| `--ink` | `#0b0b0b` | Text, black posters | |
| `--red` | `#ff2d1a` | Fields, display type | ink on red 5.3:1; red on ink 5.3:1; red/paper 3.3:1 (display sizes only) |
| `--red-text` | `#cf2210` | Small red text on paper | 4.8:1 |
| `--cobalt` | `#1d2cf3` | OpenArc poster only | white 7.8:1 |
| `--yellow` | `#ffe14a` | notch poster only | ink 15.1:1 |

Each poster sets `--bg`, `--fg`, `--mut`, `--acc` and `--hot` through a class (`.poster`, `.ink`, `.red`, `.cobalt`, `.yellow`). Small text on red is always black; paper-on-red is reserved for the giant numerals.

## Type

One family: **Archivo** variable (`app/fonts/Archivo-var.woff2`, width 62–125, weight 100–900), loaded twice through `next/font/local` from the same file:

- `--font-text`: normal metrics, for captions and body (16px, 1.45).
- `--font-display`: `ascent-override: 72%`, `descent-override: 6%`, so lines of capitals stack at `line-height: 0.8` without their boxes overlapping. Used by `.d`, with `.d-x` (width 125) and `.d-c` (width 62).

Giant words are sized in `cqw` against the poster's inner container so they fill the grid exactly at every viewport (e.g. MEHUL is 4.82em wide at width 125, so `20.6cqw`). If a word changes, re-measure.

Captions are sentence case. Meta text is 13–14px minimum, body 15–16px.

## Layout

- `.inner` is the container (`container-type: inline-size`), `--m` page margin, `--g` gutter, `--cols` 4 below 900px and 12 above.
- `.grid` children span all columns by default; each poster places its blocks with explicit `grid-column` rules at 900px.
- `.strip` is the imprint line at the top of each poster and carries the section name (Receipts, Work, Projects, Awards, Contact).

## Motion

- **Name**: on load MEHUL widens from width 62 to 125 and DADLANI gains weight until both fill the grid (760ms, ease-out). On hover the axes swing back, letter by letter.
- **Scroll**: `[data-k]` elements get two numbers, `--p` (0→1 across the viewport) and `--e` (0→1 over the entrance). CSS drives them with `animation-timeline: view()`; `components/kinetic.tsx` writes the same numbers where that is unsupported. They feed transforms and one clip-path: 100K+ scales up, the CLOSED stamp lands, the version ticker slides, the OpenArc screenshot rotates, the notch pill widens, HIRE? stretches.
- The registered initial values (`--p: 0.5`, `--e: 1`) are the finished state, so no JS, no support, and `prefers-reduced-motion` all show a complete poster. Nothing is server-rendered hidden.
- 100K+ counts up once on first sight (`components/count-up.tsx`); the server renders the final number.

## Rules

- Words and numbers come from `lib/content.ts`. Footnote jokes are the only added copy.
- No links to the private OpenArc or ApplyOS repos.
- Big numerals are real figures (100K+, 50+, 319, 2,600+, 51), never section counters.
- The `v01 … v50+` ticker is decoration (`aria-hidden`) and says so in its footnote.
