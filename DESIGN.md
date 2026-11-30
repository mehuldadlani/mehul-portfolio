# Design: Drafting Table

## Concept

The site is one engineering drawing on a drafting table. The table is a cyanotype print (real Prussian blue, not dark-mode navy) with a 64px grid and a 16px minor grid. Paper sheets lie on it. One warm redline marks revisions, calls to action and active states. Every part of the page maps to a part of a real drawing:

| Drawing part | On the site |
|---|---|
| Dimension lines | Measure the name in the hero and report its true rendered width and height in px |
| Title block | Role, current company, location, revision, date and the CV link |
| Loose spec sheets | OpenArc, Klydo and notch, dealt onto the table; real links |
| Revision table | Work history, newest first; revision D is the current job |
| Drawing sheets with plates | Projects: screenshots as plates, a redline "Hard constraint" box, stats, links, a title strip |
| Second print | The cyanotype / vellum switch swaps table and sheets |
| Index | The ⌘K command palette |

Colour strategy: **Committed**. Whole regions belong to one colour: blue table, paper Work sheet, blue Projects table with paper sheets, deep-blue Awards, and a full redline Contact field.

## Colour

Tokens live in `app/globals.css`. Two token sets share the same names; `.paper` flips a region to the other set, and `html[data-print="vellum"]` swaps them globally.

| Token | Cyanotype | Vellum / `.paper` |
|---|---|---|
| `--surface` | `#14438f` | `#f2efe6` |
| `--deep` | `#0c2f6b` | `#ebe7dc` |
| `--ink` | `#f3f6fb` (8.7:1) | `#0a1f3d` (14.3:1) |
| `--muted` | `#c9d9f3` (6.6:1) | `#364c6e` (7.6:1) |
| `--faint` | `#adc3ea` (5.3:1) | `#4a6083` (5.6:1) |
| `--accent` (small redline text) | `#ffb3a0` (5.5:1) | `#b3331a` (5.4:1) |

`--redline: #ff6b4a` is used for fills, strokes and display-size type only (3.3:1 on blue). Text on a redline fill is `--night: #0a1f3d` (5.8:1). The `.redfield` class (Contact) sets every text token to `--night`.

## Typography

- **Display:** Nippo 500/700, self-hosted in `app/fonts` via `next/font/local`. The name, section titles, company and project names.
- **Body:** IBM Plex Sans 400/500/600 via `next/font/google`. All reading text, 16px or larger.
- **Data:** JetBrains Mono, only for measurements, dates, counts, URLs and title-block field labels (12px minimum).

## Motion

- One authored moment: on load the dimension lines draw outward and the three spec sheets are dealt onto the table with a slight overshoot (CSS keyframes, done within 800ms, content is visible without JS).
- Letters of the name swap to a redline construction outline on hover and linger on the way out.
- Spec sheets can be picked up with a mouse on wide screens and square themselves to the 64px grid on drop. Touch scrolls normally.
- The print switch wipes from the click point with the View Transitions API.
- A 2px redline along the top edge shows reading progress (CSS scroll-driven animation, where supported).
- Smooth wheel scrolling with Lenis (`lerp 0.1`, touch native, anchors on).
- `prefers-reduced-motion`: no entrance, no wipe, no Lenis; everything is simply in place.
- Sounds are opt-in (Web Audio, off by default, persisted): a tick, a snap on drop, a two-note confirm.

## Components

- `components/hero.tsx`: name, dimensions, title block, spec sheets, receipts strip.
- `components/drag-sheet.tsx`: pointer drag with grid snap.
- `components/tools.tsx`: sound switch, print switch, ⌘K index (native `<dialog>`).
- `components/work.tsx`: revision table. `components/projects.tsx`: drawing sheets. `components/closing.tsx`: awards, education, stack, contact.
- Custom classes sit in `@layer components` so Tailwind utilities can override them.

## Rules

Square corners everywhere. No glow, no gradient text, no custom cursor, no scrambled text. Uppercase mono appears only as field labels inside title blocks and table heads. Shadows belong to paper sheets only, with offset and blur.
