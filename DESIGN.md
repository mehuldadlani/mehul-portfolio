# Design: Signal

## Concept

The site is an instrument. A mobile and native engineer's portfolio presented like a hardware product page: a faceplate with a dot-matrix readout, one dial, one switch, and spec sheets instead of project cards. References are Teenage Engineering product pages, dot-matrix displays and Swiss rail timetables. It replaces the navy blueprint site completely: no grid background, no navy, no corner ticks, no shader.

## Surfaces and colour

Tokens live in `app/globals.css`. Sections pick a surface with a class; components only use the semantic variables (`--bg`, `--fg`, `--muted`, `--faint`, `--line`, `--raise`).

| Token | Value | Use |
|---|---|---|
| `--graphite` | `#0e0e0f` | Dark surface (hero, projects) |
| `--paper` | `#ecebe6` | Light surface (receipts, work, awards) |
| `--ink` | `#111112` | Text on paper and on signal |
| `--signal` | `#d4ff3a` | The one signal colour |
| `--lcd` | `#070807` | Readout background |

| Class | Behaviour |
|---|---|
| `.theme-dark` / `.theme-paper` | The two page surfaces. They swap when the visitor inverts the page (`html[data-flip]`). |
| `.theme-device` | Hardware (header bar, faceplate, palette, toast). Always dark, never swaps. |
| `.theme-signal` | The contact block, the only full-signal surface. |

Signal rules: on graphite it is text, LEDs and the primary button. On paper it is only ever a fill behind ink (`.hl`, `.sig`), never text. Measured contrast: fg on graphite 17.1, muted 8.1, faint 5.6; ink on paper 15.8, muted 7.0, faint 4.9; ink on signal 16.3; LCD label 8.9.

## Type

- **Bricolage Grotesque** (variable: `wght` 200 to 800, `wdth`, `opsz`), via `next/font`. Display and body. Display is 800 with tracking between -0.04em and -0.055em; the name and the section headings are sized from the column width so they span it.
- **Doto** (700, 900): dot-matrix face, only for readouts and numbers (LCD, receipts, stats, award places, toast).
- **Geist Mono**: dates, stack lines and key caps only.

Body is 16 to 17px; functional meta never drops below 13px.

## Layout

1. Hero (graphite): the name across the full column, positioning line, Résumé and email, the faceplate.
2. Receipts (paper): four hard numbers as departure-board rows, each row a link to its proof.
3. Work (paper): timetable rows; Klydo carries the phone screenshots and the case-study link.
4. Projects (graphite): a three-row index, then one spec sheet per project (status LED, type, year, stack, pitch, "The hard part", stats).
5. Awards, education, stack (paper).
6. Contact (signal).

Section headings are the plain words Work, Projects, Awards, Contact. No eyebrows, no section numbers.

## Interaction

- **Name**: on load each letter starts as a dot-matrix glyph and resolves into the grotesk, left to right (CSS only, about 700ms, the page's one authored entrance). After that each letter flips back to dot-matrix under the pointer and fades back; under a finger on touch.
- **Dial**: `role="slider"`, drag or arrow keys, sets the weight of the name from 200 to 800 in steps of 50.
- **Sound**: off by default. The switch on the faceplate, the header button or `S` turns it on; the choice is stored in `localStorage` (`signal:sound`). All tones are synthesised with the Web Audio API in `lib/sound.ts`; there are no audio files.
- **Invert**: header button or `I`. Graphite and paper swap, wiping out from the button with a view transition (`clip-path` circle). Stored in `localStorage` (`signal:flip`) and applied before paint.
- **Command palette**: `⌘K`, `Ctrl+K` or `/`; a native `<dialog>`. Sections, résumé, copy email (inline "Copied"), sound, invert, projects, links. Single letter keys (`W P A C T R E S I`) work without opening it. On phones the same palette is the menu.
- **Smooth scroll**: Lenis on wheel only (`lerp 0.1`, native touch, anchors on); never started under reduced motion.
- **404**: a tuner. Turn the dial until it locks on a station that exists; the station list is also plain links.

## Motion rules

One entrance (the name). Everything else is feedback: press scale 0.97, switch travel, 160 to 200ms ease-out state changes. The palette opens without animation. Nothing fades in on scroll. The reading-progress line is CSS scroll-driven where supported. `prefers-reduced-motion` removes the entrance, the wipe, the colon blink, the progress line and Lenis.

## Without JavaScript

All content, the hero status and every link render as static HTML. The clock falls back to the UTC offset, the letter flip still works on hover (it is CSS), the first OpenArc screenshot stays visible. The dial, sound, palette and invert need JS.
