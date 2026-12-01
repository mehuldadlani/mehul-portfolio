# Design: Dither

The landing shader from the previous site is kept. Everything else is redesigned around it: the page is printed in the shader's three inks, and every tone that is not one of those inks is an ordered-dither pattern.

## The one rule

`c0 → c1 → c2` is the colour ramp in `components/dither-shader.tsx`. The page uses exactly those three inks plus `paper`. There are no other colours and no opacity greys: a mid-tone is a 2px Bayer cell of two inks (`.tone-12/25/50/75`), a shadow is a 50% tone offset 6px (`.lift`), a section boundary is a Bayer gradient (`.ramp`).

## Tokens (`app/globals.css`, `lib/plate.ts`)

| Ink set | c0 (ink) | c1 (mid) | c2 (tint) | paper |
| --- | --- | --- | --- | --- |
| Cobalt (default, the live shader's own colours) | `#0f1c36` | `#265790` | `#b8deff` | `#f3f6fa` |
| Oxide | `#2b100a` | `#a8321c` | `#ffd0b8` | `#faf5f1` |
| Moss | `#0c2414` | `#1e6b3a` | `#c4f0b2` | `#f4f8f1` |
| Amber | `#2a1903` | `#8a5300` | `#ffd887` | `#fbf7ec` |
| Toner | `#111111` | `#555555` | `#dcdcdc` | `#f6f6f4` |

Semantic tokens: `--bg` paper, `--fg` c0, `--accent` c1, `--tint` c2, `--muted` c0 at 72% over paper. A `.slab` is the same sheet with paper and ink swapped (`--accent` becomes c2). "Negative" swaps the whole page and slabs swap back.

Contrast is checked for every ink set, positive and negative, by `node scripts/contrast.mjs`. Lowest pair in the default set: muted on tint 5.0:1; accent on paper 6.8:1; body 15.6:1.

## Type

- Display: **Anybody** 900 at 125% width, uppercase, for the name and section words. 800 at 112% for company names.
- Text: **Schibsted Grotesk**, 17px body, 22–27px lead.
- Meta: **Azeret Mono** 12–12.5px for dates, captions, plate labels and controls.
- The name sits on a 50% dither of the mid ink, offset 0.06em. It is a CSS pseudo-element; the `h1` is plain text.

## Layout

Light sheet, 1320px max, 2px ink rules. Paper sections and ink slabs alternate and meet in 64px Bayer ramps:

hero (paper) → receipts (slab) → Work, Projects (paper) → Awards, education, toolbox (slab) → Right now, Contact (paper) → footer with the game (slab).

- **Hero:** role line, name, `profile.lead`, "Now building at Confido Health", CV button, email, GitHub, LinkedIn on the left; the plate on the right. On phones the text comes first and the plate follows.
- **Receipts:** four numbers, each a link to its proof.
- **Work:** date rail, company, role, points, stack. Confido Health is shown plainly (company, "2026 – now") until its title and start month are confirmed in `lib/content.ts`.
- **Projects:** OpenArc as the feature with three screenshots; notch and ApplyOS side by side. No links to the private repos.
- **Right now:** flex cells that grow to fill the row, so any number of them can render.

## The plate (hero shader)

Same algorithm as before: fbm domain-warped value noise, Bayer 8×8 ordered dither, three-ink ramp, pointer-reactive warp, ~30fps, paused off-screen and when the tab is hidden. Framed as a plate with its original labels (`ASCII_DITHER // FBM_WARP`, `30 FPS`, `SHADER_OUTPUT · 0x10`).

Changes: the buffer is sized in dither cells (default 2 CSS px) and scaled with `image-rendering: pixelated`, so dots are square on any DPR; `u_levels` and `u_warp` are uniforms; the loop starts at t = 12, the poster's frame.

Fallbacks: under reduced motion the canvas draws one still frame (label `STILL`). Without WebGL or without JS, a CSS poster shows instead (label `POSTER`): the t = 12 frame as three 1-bit PNG masks (`public/plate/l1–l3.png`, 8 kB total) coloured with the current inks, so it follows the ink set too. `scripts/dither-assets.mjs` regenerates the masks, the ramp tile, the OG plate and the icon.

### Control panel (the one toy)

Ink (five sets), Levels (2, 3, 4, 6), Dot (1, 2, 3px), Warp (0–6), Negative, Save frame (PNG at 4px cells), Reset. Ink and Negative re-ink the entire page, not just the canvas. Settings are not persisted.

## Motion

- **One authored moment:** the plate develops top-down behind a Bayer edge on load (760ms, stepped, CSS only).
- **Ink wipe:** changing ink or Negative runs a View Transition where the new sheet is revealed top-down behind the same ramp tile, in 16px steps so the pattern stays registered. Instant without View Transitions or under reduced motion.
- **Develop:** dithered screenshots dissolve to colour in 4×4 Bayer order (16 steps, ~350ms) on hover, keyboard focus or tap; tap or Enter pins. Instant swap under reduced motion.
- Everything else is 150ms state changes. No scroll-triggered reveals.

## Dithered screenshots (`components/dither-image.tsx`)

Server HTML is the plain `next/image`. On the client a canvas over it prints the image through the same 8×8 matrix and the current ink ramp at 2px cells, re-printing when the ink or levels change. No JS means colour screenshots, not missing ones.

## Right now panel (`components/now.tsx`, `lib/live.ts`)

Building at (`profile.current`), Bangalore time (client clock, with a drawn day/night strip), latest public GitHub activity (server fetch, hourly revalidate, `openarc`/`applyos` filtered), notch version from pub.dev, optional last.fm (`LASTFM_API_KEY` + `LASTFM_USER`). Every fetch fails soft and its cell is omitted. The `offClock` slots in `lib/content.ts` are empty and render nothing until filled.

## Command palette

`⌘K` / `Ctrl+K`, the nav button, or "Command palette" in the footer. Loaded on first use. Jump to a section, open CV/GitHub/LinkedIn, copy the email, switch ink, set levels, toggle negative, reset, print, play the game. Native `<dialog>`.

## Print

`@media print` forces black on white, drops the nav, controls, ramps, canvases and game, shows the poster and writes out link URLs. "Print this page" in the palette calls it.

## Footer game: Threshold (`components/threshold-game.ts`)

The shader's look as a side-scrolling playfield on a 2D canvas at 4px cells. Steer the light along the dark band, collect bits, stay out of the highlights: exposure fills while you are in them and the frame clips to white at 100%. Sixty seconds, speeding up and narrowing.

- Arrows or WASD; drag on touch (the light keeps its offset from the finger); Esc or the Quit button ends it.
- Keys are captured only while the playfield has focus; it pauses on blur, off-screen and when the tab is hidden. `touch-action: none` only while playing.
- Static server-rendered panel at rest (≤ 400px desktop, 440px phone); game code is a dynamic import on first Play.
- Best score in `localStorage` (`dither.threshold.best`); result announced in a live region. No flashing, no shake, no sound.

## Accessibility

Skip link, 2px focus ring in the accent ink, 44px targets on touch, native radios/range/checkbox for the controls, `prefers-reduced-motion` honoured throughout, all content in server HTML.
