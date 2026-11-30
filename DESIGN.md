# Design: Datasheet

## Concept

Mehul presented as an integrated circuit: part number **MD-2026**, datasheet Rev D. The page borrows the structure of a TI / Analog Devices datasheet (features, applications, description, pinout, ratings tables, timing diagram, application circuits, revision history, package, ordering) and uses it as a fast, scannable CV. The format is the joke; the numbers are real.

## Theme

Light only. Paper white, black ink, one signal colour (solder-mask green). No gradients, shadows, glows or rounded cards. Depth comes from rules: 2px ink rules open a section, 1.5px rules frame tables and figures, 1px grey rules separate rows.

## Colour (tokens in `app/globals.css`)

| Token | Value | Use | Contrast on paper |
|---|---|---|---|
| `--paper` | `#fafaf6` | Page | n/a |
| `--paper-2` | `#efeee7` | Table heads, revision bands, pin pads | n/a |
| `--ink` | `#131311` | Text, rules, chip body | 17.6:1 |
| `--muted` | `#4b4b45` | Secondary text | 8.4:1 |
| `--faint` | `#66665e` | Meta, captions, hints | 5.5:1 |
| `--rule` | `#c8c7bd` | Row rules, dot grid | decorative |
| `--signal` | `#006b3a` | Links, section numbers, live trace, hot values | 6.4:1 |
| `--signal-tint` | `#dfeee4` | Live pulse fill, button hover | n/a |

Green is the only colour. It marks things that are live: links, the current job's trace, the hovered pin, measured values.

## Typography

IBM Plex throughout, via `next/font`.

- **IBM Plex Sans Condensed** 500/600/700: name, section and sub-section headings.
- **IBM Plex Sans** 400/500/600: body (16px, 15 to 15.5px in tables and lists).
- **IBM Plex Mono** 400/500: part numbers, table heads, values, symbols, figure diagrams. Mono is used for data and identifiers, not as decoration.

Functional meta never goes below 12px. Numbers are tabular.

## Layout

- One sheet, max 1272px. Sticky running head with the part number, plain-word nav (Specs, Timeline, Work, Projects, Awards, Contact), Download PDF and Résumé.
- Page 1: name, role line, lead, résumé and email, then Features / Applications / Description / Pin configuration in three columns at 1280+, two at 1024+, one below.
- Sections are numbered the way datasheets number them (5, 5.1, 5.2). Every section heading carries a boxed plain-word alias (Work experience, Projects, Education, Contact) so nobody has to decode the metaphor.
- Tables that cannot fit a phone scroll inside their own container with a visible "scrolls sideways" hint. The pinout becomes a pin list below 768px.

## Motion

- Page load: the 16 pin traces draw outward from the package (transform only, 620ms, staggered).
- One scroll moment: the timing diagram sweeps in left to right like a scope trace (clip-path, 800ms, once).
- State changes are 150ms colour transitions. No section fade-ins.
- Reduced motion: everything is simply drawn. Without JS the page is complete; the sweep and probe are enhancements.

## Interactions

- Hover or focus a pin: its trace and pad turn green. Pins 2 to 5 (CV, EMAIL, GITHUB, LINKEDIN) are real links.
- Probe on the timing diagram: hover, tap or use arrow keys to read which lines are high in a given month. The native cursor is never hidden.
- Download PDF calls `window.print()`. The print stylesheet lays the page out on A4 with the pinout on page 1, no nav, and URLs printed next to key links.

## Voice

Dry datasheet English. Jokes live in 5.1, 5.2, footnotes and captions; 5.3 onward is strictly factual and says so. Never invent a number: `lib/content.ts` is the source.
