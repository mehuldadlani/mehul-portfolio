# Design: Arcade (MD-26 Pocket)

## Concept

The portfolio is an original handheld console, the **MD-26 Pocket** (no real console's branding, logos or characters). The hero is the device itself: a cream LCD title screen with the player card, a second backlit screen with stats, a d-pad and two console buttons that are the real links ([A] Résumé, [B] Email). Below it, the game continues: Work is a world map / level select, Projects are inventory items, Awards are trophies, Contact is the "Continue?" screen, and the footer is the credits.

Everything is server-rendered HTML that reads fine with JS off. The game layer is garnish on top.

## Color

Dark theme chosen for the scene (a game at night), not by habit. Hex tokens in `app/globals.css`; contrast checked with `pal.py` on the final values.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--night` | `#15123A` | Page | |
| `--night-2` | `#1F1A4E` | Panels, cards | |
| `--night-3` | `#2A2370` | Chips, raised fills | |
| `--device` | `#2C2575` | Console body | |
| `--void` | `#0E0B26` | Bezels, slots, pixel outlines | |
| `--line` | `#3D3590` | Pixel borders | |
| `--cream` | `#F8EED8` | Primary text | 15.4 on night, 13.5 on panel |
| `--muted` | `#C9C1E6` | Secondary text | 10.4 / 9.1 |
| `--faint` | `#A39BD0` | Meta, hints | 6.9 / 6.0 / 5.2 on night-3 |
| `--hot` | `#FF6B8B` | The one accent: A/B buttons, boss, LED | 6.6 / 5.7 |
| `--gold` | `#FFC940` | Material: trophies, cursor, links | 11.6 |
| `--mint` | `#7EE0B0` | Material: cleared, item stats, stat bars | 11.2 |
| `--screen` | `#F4E9CF` | LCD screens, Continue panel | |
| `--ink` / `--ink-2` | `#1B1645` / `#4A4280` | Text on the LCD | 14.0 / 7.3 |
| `--hot-ink` | `#C2214A` | Accent on the LCD | 4.8 |

## Typography

- **Pixel display:** Jersey 10 (`--font-pixel`, next/font), headings, labels, buttons only. Single weight; `font-synthesis-weight: none` so it never faux-bolds. Chosen over Pixelify Sans because Pixelify's `C` and `5` read as `O` and `S` at small sizes ("Oyber Delta OTF").
- **Body:** Atkinson Hyperlegible Next, 17px, `text-wrap: pretty`, measure ≤ 68ch.
- **Data:** Atkinson Hyperlegible Mono for periods; `tabular-nums` on every number.

## Pixel language

- Boxes use the four-flat-shadow notched border (`.px-box`), the native shape of the world. Corners of the console use a stepped `clip-path`.
- Sprites (player, trophies, lock, arrow, flag, skull, phone, anvil) are string maps rendered to merged SVG `<rect>` runs (`components/sprite.tsx`), `shape-rendering: crispEdges`. No sprite sheets.
- Backgrounds: a sparse static star field (2px squares, ≤ 35% opacity). No glows, no gradients, no grain over text.

## Motion

- **The one authored moment:** the title screen powers on like a CRT (clip-path line → full screen, 700ms ease-out, `both`). Content is in the HTML at rest.
- Small, state-driven bits: "Press start" blinks five times and stops; the level cursor bobs in 2-frame steps; level cards and toasts enter in 240–320ms; console buttons press down 3px.
- Keyboard moves on the map are instant (no animation on repeated keyboard actions).
- `prefers-reduced-motion`: boot, blink and bob off; cards and toasts crossfade only; smooth scroll off.

## Interaction

- **Level select:** roving tabindex. ←/→ (or A/D, W/S, Home/End) move the cursor, Enter/click opens the level card. Without JS every level card is shown.
- **Just the facts:** header switch toggles `html[data-view=facts]`, showing a plain summary and hiding the game. Persisted. "Skip cutscene" links to `#facts`, which also works without JS via `:target`.
- **Secret achievements:** Due Diligence (open the résumé), Thorough Recruiter (scroll to the credits), Completionist (open all four levels), Cheater (respect) (Konami code). Saved in `localStorage` (`md26.save`), counter in the header, toast via an `aria-live` region.
- **Sound:** off by default. Web Audio square/triangle blips (`lib/sfx.ts`), AudioContext created inside the first user gesture.
- **CRT:** off by default. Scanlines and a vignette only on the two hero screens and the map.

## Layout

- Max width 1200px. Hero device: two screens side by side ≥ 960px; stacked below with controls between them so the A/B buttons sit in the first phone viewport.
- Section headings say what they are (Work, Projects, Awards, Contact) with the game name as a small tag after them.
- Inventory: one large legendary slot (OpenArc with screenshots) beside a column of two smaller items. Awards: trophy rows. Contact: the cream "Continue?" screen with four big buttons.
- Header sticky ≥ 860px only. Z-index: header 50, toast 60, skip link 80.
