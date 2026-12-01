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
- **Working d-pad:** four real buttons (38–40px arms, hit area extended outward to 44px). ▲▼ jump between sections (Top, Work, Projects, Awards, Now, Contact), ◀▶ change level on the world map. A and B stay the real résumé and email links. A one-line hint sits under the controls. While Ship It runs, ◀▶ steer the player instead (the game cancels the `md26:pad` event).
- **Ship It (mini-game):** "Play Ship It" on the title screen lazy-loads `components/ship-it.tsx` (next/dynamic, ~3 kB) and portals it over the LCD; the title content goes `inert`. A step-based 7×8 LCD grid in the spirit of single-game handhelds: catch crates, dodge bugs, three lives, ticks speed up. ←/→ or A/D, device d-pad, or tap a side of the screen; P pauses; Esc quits and returns focus. Pauses when scrolled off-screen or the tab is hidden. High score in the save; the game-over board reads "1. Mehul 50+ releases, in production / 2. You N, on an LCD" (50+ comes from `receipts`).
- **Cartridges (Projects):** three cartridges in a rack; the pressed one sinks into the slot and its project card loads with a 340ms clip-path wipe. Buttons with `aria-pressed` + `aria-controls`, ←/→ swap. `#openarc` / `#notch` / `#applyos` links insert the right cartridge. Without JS the rack is hidden and all three cards show.
- **Boss fight (OpenArc):** "Boss: Behaviour Drift", HP 319 (one per Arc behaviour, from `projects[0].stats`), weapon "Run 2,600+ tests". The bar drains in 22 steps over ~1.2s; Rematch refills. Numbers only from content.ts, and no pass-rate claim.
- **Now / Save file:** LV = whole years since the first job's start month in content.ts, with a 12-segment bar for months into the next level. Cells: building at Confido Health, Bengaluru clock (client, per minute), latest public GitHub activity on Mehul's own public repos (never openarc/applyos, never commit messages) and the latest notch version from pub.dev, both server-fetched with `revalidate: 3600` and hidden on any failure. `offClock` slots in content.ts (on repeat, reading, places, hobbies, rig) and optional Last.fm (`LASTFM_API_KEY` + `LASTFM_USER`) render only when filled.
- **Continue? + coin slot (Contact):** a 9→0 countdown that runs only while the panel is on screen and ends in nothing ("this machine has no game over"); "Insert coin" stops it and counts credits.
- **Credits roll:** the footer is a role/name roll built from content.ts. With `animation-timeline: view()` each block rides in 28px on the page scroll (transform only); otherwise static.
- **Credits Breaker (footer game):** under the roll, an "Also starring" cream LCD panel lists the stack from content.ts as a brick wall (plain `<ul>`, readable at rest and without JS, where the paddle, ball and Start button are hidden). Start fetches `components/breaker.tsx` on demand (dynamic import, ~3.6 kB gz). Breakout, a different genre from Ship It: the bricks stay real DOM text that the game measures and hides, a canvas on top draws only paddle, ball and pixel bits. 3 lives, a 90 second clock that starts on launch, the four group names are red "boss" bricks that take two hits, ball speeds up as the wall thins. Score: 10 a hit, +20 per boss, clear bonus 5 per second left + 50 per life. Clear the wall → "Thank you for playing", score, best (in `md26.save` as `brk`) and the "Broke the Credits" secret. ←/→ or A/D move, Space/Enter launch, P pause, Esc quit (focus returns to Start); mouse or drag on the field moves the paddle, tap launches. Keys are heard only while focus is inside the panel, `touch-action: none` only on the canvas while playing; pauses when off-screen, on a hidden tab or when focus leaves, and the rAF loop stops with it. Panel is 371px tall on desktop, 456px on a 390px phone.
- **Just the facts:** header switch toggles `html[data-view=facts]`, showing a plain summary and hiding the game. Persisted. "Skip cutscene" links to `#facts`, which also works without JS via `:target`.
- **Secret achievements (11):** Due Diligence (open the résumé), Thorough Recruiter (reach the last line), Completionist (open all four levels), Cheater (respect) (Konami code), Release Manager (ship 10 in Ship It), Cartridge Collector (load all three), Test Runner (fight the boss), Big Spender (three coins), Broke the Credits (clear Credits Breaker), Speedrunner (Contact within 10s of load), Night Owl (visit 00:00–05:00 IST). Saved in `localStorage` (`md26.save`, with high score and coins), counter in the header, slots under Awards, toast via an `aria-live` region.
- **Sound:** off by default. Web Audio square/triangle blips (`lib/sfx.ts`), AudioContext created inside the first user gesture.
- **CRT:** off by default. Scanlines and a vignette only on the two hero screens and the map.
- **Reduced motion:** boss resolves instantly, cartridges and cards crossfade, countdown and credits roll stay still. Ship It is tick-based, so it has no continuous motion to begin with. Credits Breaker stays playable (it is user-started) but drops the field shake and the pixel bits.

## Layout

- Max width 1200px. Hero device: two screens side by side ≥ 960px; stacked below with controls between them so the A/B buttons sit in the first phone viewport.
- Section headings say what they are (Work, Projects, Awards, Contact) with the game name as a small tag after them.
- Projects: a cartridge rack above one loaded project card (OpenArc: text left, screenshots right; the others in two text columns). Without JS: one large legendary slot beside a column of two smaller items. Now: save-file panel, identity left, cells right. Awards: trophy rows. Contact: the cream "Continue?" screen with four big buttons.
- Header sticky ≥ 860px only. Z-index: header 50, toast 60, skip link 80.
