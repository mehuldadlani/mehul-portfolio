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
| Revision table | The REV letter in the title block opens the real work history as a drawer |
| Pinned sheet, general notes | "Off the clock": a live revision log, plus scale bar, north arrow and a "Do not scale drawing" stamp |
| Tracing paper | An overlay on OpenArc plate 1 that carries the architecture notes |
| Hard copy | A print stylesheet with a cover sheet |
| Inspection | "Freehand tolerance", the footer game: four shapes drawn by hand and graded against the fitted ideal |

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
- Sounds are opt-in (Web Audio, off by default, persisted): a tick, a snap on drop, a two-note confirm, a stamp thud and a paper-plane whoosh.

## Components

- `components/hero.tsx`: name, dimensions, title block, spec sheets, receipts strip.
- `components/drag-sheet.tsx`: pointer drag with grid snap (rounds to the grid, then clamps to the table).
- `components/tools.tsx`: sound, print and markup switches, the Index (native `<dialog>`), the `M` key, and the loader for the ruler.
- `components/stamp.tsx` + `lib/stamp.ts`, `components/markup.tsx` + `lib/markup.ts`, `components/ruler.ts`, `components/coffee.tsx`: see Interactions.
- `components/off-clock.tsx` + `lib/live.ts`: the pinned "Off the clock" sheet and its server fetches. `components/scale-stamp.tsx`: the zoom-aware stamp.
- `components/rev-drawer.tsx`: the REV letter and its drawer (the table itself is server-rendered in `hero.tsx`).
- `components/tracing.tsx`: tracing paper over OpenArc plate 1. `components/pencil.ts`: pencil mode, its own chunk. `components/print-cover.tsx`: the printed cover sheet.
- `components/freehand-sheet.tsx` (server HTML, the panel at rest), `components/freehand-start.tsx` (the one button that ships with the page) and `components/freehand.ts` (the game, its own chunk): see Footer game.
- `components/work.tsx`: revision table. `components/projects.tsx`: drawing sheets. `components/closing.tsx`: awards, education, stack, contact.
- Custom classes sit in `@layer components` so Tailwind utilities can override them.

## Layout rules that keep things from overlapping

- **The hero pile is one unit.** At 1280px and up `[data-table]` is a size container and every sheet is placed in `--u`: a hundredth of the table's width, capped by its height (`min(1cqw, (100cqh - 190px) / 46)`). Change a sheet's size or position only in `--u`, then run the sweep; never go back to fixed pixels. At rest no sheet's rotated box may touch another sheet, the title block, the lead column or the hint line.
- **The fold.** The title block sits at the top of its column and the hero is sized from `100svh`, so at 1280x800 and 1366x768 the whole title block and the receipt numbers are in the first viewport. The name is capped at `13svh` for the same reason.
- **Below 1280px** the three sheets share one height (768px and up) or become a labelled sideways strip with a "3 sheets. Swipe" caption (phones).
- **Nav.** Tool buttons show icons only below 1024px and are 44px on touch. Phones get a single Index button; sound, print and markup are commands inside it.
- **Reviewer's notes are flow text.** A note is a real element placed after the block it comments on, hidden until markup is on. It is never positioned over content, so turning markup on makes the page a little longer instead of covering anything. Marks (circle, underline, arrow, tick, revision cloud) are absolutely positioned inside the element they mark and may not leave it by more than 16px.

## Interactions

Everything here is user-triggered, works with reduced motion (only the travel is removed), and plays a sound only if the visitor turned sound on. The copy is final; keep the voice dry, about the paperwork and the reviewer, never a new claim about Mehul. Numbers come from `lib/content.ts`.

| What | Trigger | What happens | Copy |
|---|---|---|---|
| Approval stamp | `Approve` in the title block's CHECKED BY row | A redline `APPROVED / CHECKED BY YOU · <local ISO date>` stamp lands at a random -7 to +7 degrees. Up to four; they persist (`localStorage` `md-stamp`). Index command "Clear stamps" resets. | Before: `Awaiting a reviewer.` 1: `Approved. That was quick.` 2: `Approved twice. Now it's notarised.` 3: `Three stamps. The drawing is not getting more approved.` 4 (35% ink): `Ink's low. He's still approved.` then the button reads `Out of ink`. Cleared: `Stamps removed. Approval withdrawn, technically.` The stamp never says "for hire": he is employed. |
| Reviewer's markup | `Markup` in the nav, key `M`, Index command, or the `Markup` chip by the Work heading on phones. Off by default, `sessionStorage` only. | Eleven red-pen notes in Caveat (fetched only when first switched on) and their marks draw in, 300ms each, 60ms apart, as they come into view. | Name: `measured it myself. it's correct. R.` Lead: `he owns the train too?` / `yes. see Klydo.` 50+: `50+?? checked. fine.` 2,600+: `for a side project. noted.` Current job: `latest rev. ask him in person.` Klydo: `this one. lead with this.` notch: `zero. suspicious. verified.` ApplyOS: `human still required. good.` Awards: `5 podiums. no notes.` Email: `just email him.` Title block: `rev D and still tidy.` |
| Ruler | Hold Shift and move a mouse (fine pointers only; its own chunk, fetched on the first Shift press) | Redline dimension lines measure the element under the pointer in real px. | The name: `yes, it's big`. A 44px button or link: `44 px. thumb approved.` A hero sheet: `not to scale`. The hint line: `stop measuring the instructions`. A stamp: `ink bleed within tolerance`. Hint under the sheets: `Pick up a sheet. Hold Shift to measure anything.` |
| Paper plane | `Copy email` in Contact | Copies the address; a small paper plane leaves the redline field (900ms, clipped by the section). | 1: `Copied. Also sent by plane, for redundancy.` 2: `Copied again. The first plane is still in the air.` 3+: `Copied. Airspace is getting busy.` Clipboard refused: `mehuldadlani13@gmail.com, copy it the old way`. Below 640px the line sits under the button row. |
| Coffee ring | The ring by the Work heading (a real button, `aria-label="Coffee ring"`) | A caption shows for 3s; the third press adds a second ring; the fourth disables it. | `Refill requested.` `Refill denied. Ship first.` `Fine. One more.` `That's the limit. The drawing has to stay legible.` |
| Exploded view | Scrolling the notch sheet (CSS scroll timeline, no JS) | Plate N2: four layers of a phone top separate as the plate scrolls in. Static and fully exploded with reduced motion or without scroll timelines. | Legend: `Display`, `Cutout (notch, hole-punch or Dynamic Island)`, `Origin rect, reported by notch`, `Your overlay, anchored to it`. Caption: `Plate N2. Exploded view. Not to scale. No screws were harmed.` |

| Revision drawer | The `REV` letter in the title block (a link to `#work` without JS; Enter or click with JS) | A paper drawer slides in from the right (native `<dialog>`, 260ms, no travel with reduced motion) with Rev / Change / Date for every job in `work`, newest first. Esc, the Close button, the backdrop or "Full history, with plates" closes it. | `Revision history`. `Superseded revisions stay on file. Nothing was drawn over.` The current job reads `Current revision`, never an invented title. |
| Pencil | Key `P`, or Index command "Pencil: doodle on the table" (the only way in on touch). Its own chunk, fetched on first use. | A canvas over the table; one white stroke with `mix-blend-mode: difference`, so it reads as graphite on paper and chalk on blue. Strokes are stored in page coordinates and scroll with the table. Toolbar: Pencil, Eraser, Clear, Done. Arrow keys draw from mid-screen in 12px steps. `P` or Done puts the pencil down and keeps the doodle; Esc wipes it. Off, the canvas has `pointer-events: none` and is out of the tab order. While it is on, touch draws instead of scrolling. Never printed. | `Doodles are not part of the contract.` After Clear: `Table wiped. The contract is unchanged.` Hint under the hero sheets: `Pick up a sheet. Hold Shift to measure. Press P to doodle.` |
| Tracing paper | Drag, tap or arrow-key the sheet across OpenArc plate 1 (a native range input laid over the plate; a vertical swipe still scrolls) | The sheet is clipped to its position and carries three numbered outlines; each legend line turns from faint to ink once its mark is under the sheet. Starts at 34% with one note traced. All three notes are always readable text. | `Tracing paper. Drag it across the plate.` Notes restate `projects[openarc]` only: sidebar, WebKit/Chromium behind one engine protocol, the plain Swift behaviour library with its counts. |
| Do not scale | Browser zoom (desktop Chromium/Firefox: `devicePixelRatio` and viewport width moving together) or pinch zoom (`visualViewport.scale`). A monitor change or window resize is not zoom. Safari desktop does not report page zoom, so the stamp stays at rest there. | The stamp in the Off the clock notes strip restamps with the zoom level. | Rest: `Do not scale drawing` / `Applies to browser zoom too.` In: `Scaled to 125%` / `You scaled the drawing. The stamp was right there.` Out: `Smaller is still scaling.` Back: `Back to 1:1. We will say no more about it.` Notes strip: `In px, at 1:1. One grid square is 64.` (the bar really is 128px) and `North is up. So is the CV link.` |
| Print the drawing set | Index command "Print the drawing set", or the browser's own Print | Lazy plates are made eager and decoded, then `window.print()`. The print stylesheet goes to white paper and night ink, hides the nav, tools, dialogs, coffee ring and doodles, lays the hero sheets side by side, pulls the tracing paper fully across, and starts with a cover sheet (name, role, lead, sheet index, email, CV, GitHub, LinkedIn). | Cover: `Printed copies are uncontrolled: check the live drawing for the current revision.` |

## Off the clock

A paper sheet pinned to the table between Awards and Contact. It is the personal/live area, in three parts.

- **Revision log** (always): `Building at` (`profile.current`), `Local time` (Asia/Kolkata, client clock; shows the timezone without JS), `Last public commit` (GitHub public events for `profile.githubHandle`, newest push; any repo matching `openarc|applyos` is skipped) and `notch` (latest version and date from pub.dev). Both fetches live in `lib/live.ts`, run on the server with `revalidate: 3600`, time out after 4s and return `null` on any failure, including at build time; a `null` row is not drawn. With `LASTFM_API_KEY` and `LASTFM_USER` set (see `.env.example`) a `Playing now` / `Last played` row is added (`revalidate: 300`).
- **Personal slots** render only when filled in `offClock` in `lib/content.ts`: `onRepeat` and `reading` become log rows; `rig` and `hobbies` become the **Parts list** (item, part, note); `places` becomes the **Route map**, a traverse of stops, since there are no coordinates on file. They ship empty. Never fill them with guesses.
- **General notes** (always): scale bar, north arrow, the Do not scale stamp.

Copy: `One sheet pinned to the edge of the table. Machines fill in the live rows, hourly.` `No revisions were reverted in the making of this log.` Parts list: `Substitutions require written approval.` Route map: `Not to scale. Stops are in filing order, not travel order.`

Sounds (all through `lib/sound.ts`, which fires a `sfx` window event when sound is on so tests can observe it): `stamp` (a low thud), `whoosh` (the plane), plus the existing `tick`, `snap` and `ok`.

## Footer game: Freehand tolerance

The last thing on the page: a paper sheet with a drawing border inside the redline footer, above the copyright line. A board on the left, a title block on the right (stacked below 700px). At rest it is server HTML: a specimen circle that has already been inspected and stamped REVISE, the first task, and one button. Height at rest is about 350px on desktop and 510px on a phone.

- **Loading.** `components/freehand.ts` (about 4.9 kB gzipped, no dependencies beyond `lib/sound.ts`) is fetched on the first press of `Pick up the pencil`. Nothing of the game runs before that.
- **Round.** Four sheets: a circle, a straight line, a right angle, a square. 20 s each (the redline bar along the bottom of the board), one stroke each. A stroke under 70px across is refused and can be redrawn. The clock running out files a blank sheet. Then `Next sheet`, and after the fourth `Final inspection`: total out of 400, a final stamp, the best total kept in `localStorage` (`md-freehand`).
- **Inspection.** The stroke is resampled every 4px and the ideal shape is fitted to it: mean-radius circle, least-squares line, two least-squares legs split at the corner, and a square found by searching its rotation. The reading is the RMS deviation in CSS px converted to mm at 96 px/in, plus the fitted diameter, length, angle or side. The fit is drawn over the stroke in dashed redline. Circles and squares also lose marks for not closing or for going round more than once; the angle loses marks per degree off 90. 80 and up is APPROVED, 50 and up REVISE, below that REJECTED.
- **Pointer.** Mouse, pen or finger draws on the board. `touch-action: none` applies to the board only while a sheet is on the clock; at rest and between sheets a swipe over it scrolls the page.
- **Keyboard.** Space or Enter puts the pen down at a marked spot; it then moves by itself at 80 px/s. Left/Right (or A/D) steer, Space lifts it. Every stroke pulls slightly to one side, so a straight line needs a corrective tap or two and a circle is drawn by feathering one key. Running off the board ends the stroke. Enter or Space also deals the next sheet and restarts. Esc quits and returns focus to the start button.
- **Keys stay local.** The listener is on the sheet, not the window, and does nothing while the game is idle. Handled keys stop there, so Esc does not wipe a doodle and the arrows do not scroll mid-stroke. `M`, `P`, Shift and ⌘K are not game keys and keep working.
- **Pausing.** The frame loop only runs while a sheet is on the clock, and stops when the sheet is off screen (IntersectionObserver) or the tab is hidden.
- **Accessibility.** The sheet is a labelled region; the board becomes `role="application"` with the instructions as its description only while a round is on, and leaves the tab order at rest. Each result and the final total are announced through one polite live region. Reduced motion removes the stamp's landing; nothing else moves. Sounds (`tick` pen down, `stamp` per verdict, `ok` on a new best) only play if sound is on.
- **Print.** The game is not printed.

Copy. At rest: `Awaiting a draughtsman.` Without JS: `The pencil needs JavaScript. The rest of the drawing does not.` Results read `Circle: ±0.8 mm, within tolerance.` (or `outside` / `well outside tolerance`) followed by the reviewer:

| Sheet | APPROVED | REVISE | REJECTED |
|---|---|---|---|
| Circle | `Round. Suspiciously round.` | `Roughly a circle. Roughly.` | `Compass privileges revoked.` |
| Line | `Straight. The ruler is nervous.` | `Straight-ish. The ruler stays employed.` | `That line has opinions.` |
| Right angle | `Ninety degrees. You could build on it.` | `Call it ninety. The set square won't.` | `That is an angle. Not the right one.` |
| Square | `Four sides, all on speaking terms.` | `A rectangle with ambitions.` | `Counted the corners. Lost count.` |

Other lines: `Too small to inspect. Draw it bigger.` `Ran off the sheet.` `Blank sheet. Bold, but no.` `Pencil down. The sheet stays blank.` Final: `Drawing set approved. Frame it.` / `Revise and resubmit. Bring a ruler.` / `Rejected. The table sends its regards.` then `New best on file.` or `Best on file: N.` The game makes no claim about Mehul.

## Rules

Square corners everywhere. No glow, no gradient text, no custom cursor, no scrambled text. Uppercase mono appears only as field labels inside title blocks and table heads. Shadows belong to paper sheets only, with offset and blur.
