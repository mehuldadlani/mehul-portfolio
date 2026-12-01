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

- **Name**: on load MEHUL widens from width 62 to 125 and DADLANI gains weight until both fill the grid (760ms, ease-out). A cursor run across it scrubs both axes, letter by letter (see the gig-poster layer below).
- **Scroll**: `[data-k]` elements get two numbers, `--p` (0→1 across the viewport) and `--e` (0→1 over the entrance). CSS drives them with `animation-timeline: view()`; `components/kinetic.tsx` writes the same numbers where that is unsupported. They feed transforms and one clip-path: 100K+ scales up, the CLOSED stamp lands, the version ticker slides, the OpenArc screenshot rotates, the notch pill widens, HIRE? stretches.
- The registered initial values (`--p: 0.5`, `--e: 1`) are the finished state, so no JS, no support, and `prefers-reduced-motion` all show a complete poster. Nothing is server-rendered hidden.
- 100K+ counts up once on first sight (`components/count-up.tsx`); the server renders the final number.

## The gig-poster layer (round 3)

The posters are now treated as printed objects: stamped, taped, pasted over and torn. All of it is garnish. The recruiter path (name, role, lead, company, résumé, email) is unchanged and still plain HTML.

- **Tour framing.** The Work index is "the tour so far": Confido Health is tagged "On now", Klydo carries a `SOLD OUT*` stamp (`.sold`, lands on scroll via `--e`) whose footnote is the real 100K+ installs figure.
- **Pasted-over bill.** `.bill` is a taped paper slip that straddles the top edge of the Klydo poster ("Now showing: Confido Health"). `#klydo` is the one poster with `overflow-y: visible` so the slip can hang over the poster above. It links to `#tonight`.
- **Ink.** Three risograph palettes (`html[data-ink]`): red/black (default), pink/blue, orange/teal. Each swaps `--ink`, `--red`, `--red-text` and the two muted tones; all pairs are checked at 4.5:1 or better for text. The switch is a view-transition circle wipe from the swatch, then the big red type settles from a misregistered position (`misregister` keyframes). Non-default palettes keep a small permanent offset (`--mis`). The choice is stored in `localStorage` and restored by an inline script before first paint.
- **Width scrubber.** `.name` has one custom property, `--w` (0 to 1), that drives MEHUL's width axis and DADLANI's weight axis together. A cursor run across the name writes it; so does the range input (keyboard and touch). `components/press.tsx`.
- **Kerning test.** "Kern it yourself" lazy-loads `components/kern.tsx`: E, H and U are displaced; drag them or use the nudge buttons, then get a score out of 100. It only moves `translate` on the existing letters.
- **Halftone prints.** Klydo phones and the OpenArc thumbnails are `Halftone` buttons: greyscale image, a screen-blended layer of the current bright ink, and a dot screen. Hover shows the original; click, tap or Enter keeps it. Never used over text.
- **Tonight.** The personal/live poster. Local time in Bengaluru (client clock, server renders "IST"), current company, latest public GitHub activity and the notch version on pub.dev (`lib/live.ts`, server fetch, cached an hour, every failure renders as a missing line). `offClock` in `lib/content.ts` holds personal slots (on repeat, reading, places, rig, hobbies) that render only when filled. last.fm shows only when `LASTFM_API_KEY` and `LASTFM_USER` are set.
- **Tear-off flyer.** In Contact, a taped "Have you seen this engineer?" flyer with four vertical tabs. Each tab is a real link. With JS, the email tab copies the address and the others open in a new tab; the tab falls off and leaves a "Taken" stub. "Print a fresh flyer" resets it.

Without JS the press controls are hidden (`html:not(.js)`), prints are plain images, and tabs are plain links. Under reduced motion there is no wipe, no fall and no stamp landing; every control still works.

## Paste-up, the footer game (round 4)

The last thing on the page, inside `<footer class="foot">` above the colophon: a black wall stencilled "Post no bills", a stack of posters, and one more sliding in.

- **Play.** A poster slides across the wall. Tap the wall, or press Space, Enter, the down arrow or S, to paste it on the stack. Whatever overhangs is trimmed and falls away, so the next poster is that much narrower, and each one moves a little faster. Land within 1.6% of the wall's width and it counts as "Registration perfect": the poster sits square and wins back some width. Miss the stack entirely and the round ends with "Bill posters will be prosecuted." Score is posters pasted; the best is kept in `localStorage` (`pasteup-best`). Esc, or the Quit button, puts the wall back.
- **Different from the kerning test.** That one is slow and exact, drag and nudge, no clock. This one is one button and timing.
- **Files.** `components/paste-up.tsx` is the static panel, server-rendered, and the only part in the page bundle. `components/paste-up-game.tsx` is fetched on the first press (about 1.9 kB gzipped). No canvas, no assets, no dependencies.
- **Ink.** Wall, posters and offcuts use `--ink`, `--paper` and `--red`, so the game re-inks with the toggle, mid-round included.
- **Type.** The posters carry the tour dates: company and period from `work`, then project name and year from `projects`, passed in from `closing.tsx`. The type is generated content (`attr()`) on boxless spans, repeated so a trimmed poster still shows some, and the whole stack is `aria-hidden`.
- **Measures.** Everything horizontal is in `cqw` of the wall, so a resize mid-round changes nothing. Rows are `--row` (34px, 38px from 900px).
- **Manners.** The wall is a `<button>` with a label that states the current action. Keys are only read while it has focus, and `touch-action: none` applies only while a poster is moving. The loop is one `requestAnimationFrame` that runs only in the playing state; the round pauses when the wall is less than 40% on screen, when the tab is hidden, or when the wall loses focus. The result is announced through a `role="status"` line. Reduced motion keeps the game and drops the falling offcut and the camera slide. There is no sound, because this direction has no sound toggle.
- Without JS the panel is a static wall with a note; the play prompts are hidden.

## Rules

- Words and numbers come from `lib/content.ts`. Footnote jokes are the only added copy.
- No links to the private OpenArc or ApplyOS repos. `lib/live.ts` also drops them from the GitHub activity feed.
- Personal facts (music, books, places, gear) only ever come from `offClock` in `lib/content.ts`. Empty means hidden.
- Big numerals are real figures (100K+, 50+, 319, 2,600+, 51), never section counters.
- The `v01 … v50+` ticker is decoration (`aria-hidden`) and says so in its footnote.
