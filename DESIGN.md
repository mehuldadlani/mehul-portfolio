# Design: Editorial Folio

## Theme

A printed annual / independent magazine issue. Warm paper, one ink, one accent
(International Klein Blue), and exactly one dark spread (OpenArc). Light by
design: the reader is a recruiter or hiring manager skimming on a laptop in
daylight, and print conventions (masthead, cover, index, features, ledger,
colophon) give them a structure they already know how to scan.

Mood: "the cover of a confident small-press magazine — huge serif, plenty of
paper, one blue mark."

## Color

Tokens live in `app/globals.css` (`:root`). Contrast ratios are measured, not
estimated.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--paper` | `#f4f1ea` | Page | — |
| `--paper-2` | `#ebe7dd` | Klydo spread table | — |
| `--ink` | `#141412` | Text, rules, buttons | 16.4:1 on paper |
| `--muted` | `#5e5b54` | Secondary text | 6.0:1 on paper |
| `--faint` | `#6b675f` | Mono metadata | 5.0:1 on paper |
| `--accent` | `#1f3bff` | Links on hover, status, the Contact band | 5.95:1 on paper |
| `--dark-muted` | `#a7a399` | Secondary text on the dark spread | 7.3:1 on ink |
| `--dark-accent` | `#8e9bff` | Accent on the dark spread | 7.3:1 on ink |

The accent is used deliberately: hover states, the "live" status mark, the
serif-italic words on the dark spread, and one big moment — the blue Contact
band with the email set huge. Never the only carrier of meaning.

## Typography

- **Display:** Instrument Serif, roman + italic (`--font-serif`). The name,
  section titles, feature headlines, numbers. Italic words are mixed into
  headings for voice ("*without* a store release").
- **Text:** Schibsted Grotesk 400/500/600 (`--font-sans`). Body, standfirsts,
  UI. A newspaper grotesk that stays precise at large sizes.
- **Metadata:** JetBrains Mono 400/500 (`--font-mono`), 12.5px, sentence case.
  Dates, stacks, captions, folio. Never as a costume for headings.

All via `next/font/google`, self-hosted at build. Headings `text-wrap: balance`,
paragraphs `pretty`, numbers `tabular-nums`.

## Layout

- 12-column grid, max 1440px, gutter `clamp(16px, 4vw, 56px)`.
- **Masthead:** folio line ("Issue №26", Bangalore) + section nav.
- **Cover (≥1200px):** the name set across two lines at ~22vw — "Mehul" flush
  right, "*Dadlani*" flush left — with the standfirst in the space left of
  "Mehul" and the current company, Résumé and email in the space right of
  "Dadlani". Below 1200px it stacks. Receipts (100K+, 50+, 2,600+, 5) sit under
  the name, each linking to its proof.
- **Work:** Klydo as a feature with the three phone screens laid out as a
  spread (sticky on desktop), then an Experience ledger.
- **Projects:** an index table (Project / Kind / Year / Status), OpenArc as the
  full-bleed dark feature with the "hard constraint" as a pull quote, notch and
  ApplyOS as two column pieces.
- **Awards:** compact ledger + education.
- **Contact:** full-bleed Klein Blue band. **Colophon** footer.

No cards, no eyebrows, no section numbers, no gradients, no glass.

## Motion

- **Focal entrance:** the name reveals with a clip-path wipe (820ms,
  `cubic-bezier(0.16,1,0.3,1)`), second word 110ms later. CSS keyframes with
  `both`, so content is never server-rendered invisible.
- **Scroll moment:** the OpenArc plate opens from inset to full bleed
  (scroll-driven `animation-timeline: view()`, progressive; static elsewhere).
- **Hover details (pointer-fine only):** nav and index names swap to serif
  italic in blue; underlines redraw; Klydo screens fan out; receipts turn blue.
- **Index preview:** cursor-follow plate on the project index (OpenArc
  screenshot, or a blue typographic plate with the key number). rAF runs only
  while the plate catches up; never required to read the table.
- `prefers-reduced-motion`: no name wipe, no plate opening, no fan; word swaps
  become crossfades.
