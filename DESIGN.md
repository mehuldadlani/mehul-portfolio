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

- **Bricolage Grotesque** (variable: `wght` 200 to 800, `wdth`, `opsz`), via `next/font`. Display and body. Display is 800 with `opsz` pinned at 96, kerning and ligatures off, and tracking between -0.02em and +0.01em (`.name`, `.h-section`, `.mail-xl`, `.h-display` in `globals.css`). Do not track tighter: at this weight the letters touch. With `opsz` pinned the glyph widths are linear in font size, so the name and the email are sized from the column width with a single divisor each and span it at every viewport.
- **Doto** (700, 900): dot-matrix face, only for readouts and numbers (LCD, receipts, stats, award places, toast).
- **Geist Mono**: dates, stack lines and key caps only.

Body is 16 to 17px; functional meta never drops below 13px.

## Layout

1. Hero (graphite): the name across the full column, positioning line, Résumé and email, the faceplate.
2. Receipts (paper): four hard numbers as departure-board rows, each row a link to its proof.
3. Work (paper): timetable rows; Klydo carries the phone screenshots and the case-study link.
4. Projects (graphite): a three-row index, then one spec sheet per project (status LED, type, year, stack, pitch, "The hard part", stats).
5. Awards, education, stack (paper). Stack is four cells: group, one proof sentence (`stack[].proof`, restating facts already in `lib/content.ts`), tags.
6. Right now (graphite): the live input channels. See "Right now" below.
7. Contact (signal): the email, Copy email, then a reach grid of every link `lib/content.ts` has (résumé, GitHub, LinkedIn, pub.dev).

Section headings are the plain words Work, Projects, Awards, Contact. No eyebrows, no section numbers.

## Interaction

- **Name**: on load each letter starts as a dot-matrix glyph and resolves into the grotesk, left to right (CSS only, about 700ms, the page's one authored entrance). After that each letter flips back to dot-matrix under the pointer and fades back; under a finger on touch.
- **Dial**: `role="slider"`, drag or arrow keys, sets the weight of the name from 200 to 800 in steps of 50.
- **Sound**: off by default. The switch on the faceplate, the header button or `S` turns it on; the choice is stored in `localStorage` (`signal:sound`). All tones are synthesised with the Web Audio API in `lib/sound.ts`; there are no audio files.
- **Invert**: header button or `I`. Graphite and paper swap, wiping out from the button with a view transition (`clip-path` circle). Stored in `localStorage` (`signal:flip`) and applied before paint.
- **Command palette**: `⌘K`, `Ctrl+K` or `/`; a native `<dialog>`. Sections, résumé, copy email (inline "Copied"), sound, invert, projects, links. Single letter keys (`W P A C T R E S I`) work without opening it. On phones the same palette is the menu.
- **Smooth scroll**: Lenis on wheel only (`lerp 0.1`, native touch, anchors on); never started under reduced motion.
- **404**: a tuner. Turn the dial until it locks on a station that exists; the station list is also plain links.

## Interactions (second pass)

All user-triggered. Nothing here plays on load, every sound goes through `lib/sound.ts` (off by default), and every joke is about the site, the dial or the paperwork, never a new claim about Mehul. Numbers come from `lib/content.ts`. Keep the voice: dry, short, upper-case on the LCD, no exclamation marks.

- **30-second receipt** (`components/receipt.tsx`, loaded on first open). Triggers: "30-second version" in the hero (link on desktop, full-width button on phones; hidden without JS), `Q`, palette "Print the 30-second receipt" (hint "for people with 30 seconds"). A native `<dialog>` styled as till paper (`#111112` on `#f4f2ea`, 16.8:1) that feeds down in 14 steps. Name, role, company, the four receipts each linked to the same proof as the Receipts section, then `ITEMS 4 / BUZZWORDS 0 / READING TIME 30 SEC`, Résumé and Copy email, and "Thank you for skimming. No refunds on time spent turning the dial." Reduced motion: appears in place.
- **Over-torque** (`components/hero-controls.tsx`, `knob.tsx`, `lcd-log.tsx`). The LCD has a `LOG` row that reads `NOMINAL`. Turning the dial past an end stop (keep dragging, or press the arrow key again at the limit) drops the name 10 px (6 px on phones) and settles it, plays a thunk, and logs one line for 4 s. Top stop, in order, then looping from the third: `THAT IS ALL THE FONT THERE IS` / `800 IS THE MAX. I CHECKED` / `FINE. 801` (the readout shows 801 for 900 ms, then `JUST KIDDING`) / `DIAL RATED FOR 800. YOU ARE NOT INSURED`. Bottom stop: `ANY THINNER AND IT IS A HAIRLINE` / `200. THE NAME IS ON A DIET`. The log never cycles on its own. Reduced motion: no drop, the line still changes.
- **Live activity in the notch demo** (`components/notch-demo.tsx`). The cutout is a button ("Expand from the cutout", 44 px hit area). It grows into a pill from the cutout's own rectangle and collapses after 6 s or on a second tap. Dynamic Island: "Incoming: one résumé" with an `Open` link to the CV. Notch: "It's a notch. This is as lively as it gets." Hole-punch: "A hole. Doing its best." The origin label adds the demo's sizes while expanded; the caption says the sizes are illustrative.
- **Release train** (`components/release-train.tsx`, contact footer). Board at rest: `PLATFORM 1 · RELEASE TRAIN · ON TIME`. `Ship it` sends the train (cars `v48 v49 v50+`, never incremented) off to the right and a new one arrives. Board, per press: `DEPARTED HH:MM IST · NO STORE REVIEW REQUIRED` / `NEXT TRAIN: WHEN CI IS GREEN` / `THAT WAS THE LAST ONE TODAY.` (platform stays empty, button becomes `Hotfix`) / `HOTFIX DELIVERED OVER THE AIR` (one car crosses, a new train arrives, the cycle restarts). Presses are ignored while the train is moving. Reduced motion: no travel, the board still updates.
- **Service mode** (`components/service-mode.tsx`, loaded on first use). Triggers: `V`, palette "Service mode" (hint "voids the warranty"), or press and hold the header mark for 800 ms. Shows the 12-column grid (4 on phones), dashed outlines and a size tag per section, and prints a log: `GRID .. 12 COL OK` / `FONTS .. n LOADED` (computed) / `CAROUSELS ... 0 FOUND` / `COOKIE BANNER NOT INSTALLED` / `WARRANTY .... VOID` / `ESC TO EXIT`. Esc, `V` again or Exit turns it off; not persisted. The carousel and cookie-banner lines are true today. If analytics, a cookie banner or a carousel is ever added, delete the matching line.
- **Microcopy**. Copy email: button "Copied. No pressure.", toast `COPIED. NO PRESSURE.` Sound: `SOUND ON. APOLOGIES TO YOUR OPEN OFFICE.` / `SOUND OFF. AS YOU WERE.` Invert: `INVERTED. SAME FACTS.` Palette with no match: "Nothing matches "x". The dial can't help with that either. Try "work" or "email"." Footer: "⌘K runs everything on this page. Q prints the short version."

Single letter keys are now `W P A N C T R E S I Q V`, plus `/`. They do nothing while a dialog is open or a text field has focus.

## Right now (live signal)

`components/live.tsx` (section and channel rows), `music.tsx`, `atlas.tsx`; readers in `lib/live.ts`; hand-set data in `offClock` in `lib/content.ts`. The idea: the instrument's input channels. One faceplate, one row per channel: lamp, label, an LCD window with the reading, the source, and the age of the reading. It sits after Awards and before Contact, id `#now`, key `N`.

Rules:

- **A channel with no data is not drawn.** Nothing is invented. With `offClock` empty and no Last.fm key, the section is four rows.
- **Every reading names its source and its age.** Ages come from the source's own timestamp and are recounted in the browser each minute (`Ago` in `clock.tsx`); without JS the absolute date the server wrote stays. Under the panel: when it was read, and that a reading can lag an hour.
- **No blinking "live" dots.** The row lamp is a still LED: lit when the channel has a reading, hollow with `NO SIGNAL` / "no answer" when the source failed. The only motion is the LED ticker and, when Last.fm reported a track playing at the last check, the level meter. Both stop under reduced motion (the ticker becomes a static wrapping line).
- **All fetching is on the server**, with `next: { revalidate }` (3600 s; 300 s for the last scrobble) and a 4 s timeout. Every reader returns `null` on any error, so a dead network at build time or a rate limit shows "no signal" and never fails the build. The page is ISR (`revalidate = 3600`). No client fetches.
- **Private repos never show.** Only `PushEvent`s from GitHub's public feed with `public: true`, and anything matching `openarc|applyos` is dropped as a second lock.

| Channel | Source | Shown when |
|---|---|---|
| Building at | `profile.current`, "since" from the open `work` entry | always |
| Local time | `Clock`, the visitor's device clock in IST | always |
| Last public push | `api.github.com/users/<handle>/events/public` | always (or "no signal") |
| notch on pub.dev | `pub.dev/api/packages/notch` | always (or "no signal") |
| Reading | `offClock.reading` | filled |
| On repeat (LED ticker) | `offClock.onRepeat` | filled and Last.fm not connected |
| Places (route `A > B > C`) | `offClock.places` | filled |
| Last played / Now playing deck, album of the week | Last.fm `user.getrecenttracks`, `user.gettopalbums` 7 day | `LASTFM_API_KEY` + `LASTFM_USER` set |
| Heavy rotation: top tracks, top artists, six covers | Last.fm `gettoptracks`, `gettopartists`, `gettopalbums` 1 month | same |
| Atlas: dot-matrix India with a pin per place | `offClock.places` via `lib/atlas.ts` | filled |
| The rig | `offClock.rig` (groups of label and value) | filled |
| Switched on (hobby switches) | `offClock.hobbies` | filled |

Details:

- Heavy rotation rows carry the real play count and a 3 px bar proportional to the top row; the bar uses `--mark-text`, so it is lime on graphite and ink when the page is inverted.
- Album art comes from `lastfm.freetls.fastly.net` through `next/image` (`remotePatterns` in `next.config.ts`); Last.fm's grey placeholder star is treated as no art.
- The atlas is generated on the server from a coarse outline: one SVG path of dots, no map library, no asset. Pin names appear on hover or keyboard focus (CSS only) and are always written in the Places route too. A place outside India, or a name missing from the city table in `lib/atlas.ts`, appears in the route only; pass `{ name, lat, lon }` to pin anywhere inside the frame.
- Hobby switches are small, parked on, and are not controls: no hover, no pointer, no role.
- The header LCD adds `PUSH <age>` from 1500 px up, linking to `#now`. Below that the header is unchanged.
- Env vars are documented in `.env.example`. `GITHUB_TOKEN` is optional and only raises the rate limit.

## Footer game: Lock the signal

`components/signal-game.tsx` (the resting panel, in the first-load bundle) and `lib/lock-game.ts` (the game, about 2.5 kB gzipped, fetched with `import()` on the first press of Start). It sits in the contact footer between the release train and the copyright line: a `.faceplate` with a dot-matrix scope on the left and a readout column on the right (stacked on phones). About 350 px tall on desktop, 500 px on phones.

- **The game.** A dim target wave drifts on the scope. The visitor's bright wave has two dials, frequency (1 to 4 cycles) and amplitude. Inside the lock zone (6 % of dial travel) the bar along the bottom row fills in 1.2 s; outside it drains at half speed. A full bar is one lock. Each lock moves the target, widens and speeds its drift, and from the third target on adds noise to its trace. One round is 60 seconds; the score is the number of locks. Best is kept in `localStorage` (`signal:lock-best`).
- **Controls.** Arrow keys or WASD (a tap is a fine step, a hold accelerates), or drag on the scope (260 px is a dial's full travel; sideways is frequency, vertical is amplitude). Space pauses and resumes, Enter or the Again button restarts, Esc or Quit ends the round and returns focus to Start.
- **Keys stay in the game.** They are read only from the focused scope while a round is open, and stopped there, so W, A and S do not reach the page's single-letter shortcuts. `⌘K` and Tab pass through. `touch-action: none` applies to the scope only while `data-phase="playing"`; a swipe over the resting or paused scope scrolls the page.
- **Pauses on its own** when focus leaves the scope, when less than a quarter of it is on screen, or when the tab is hidden. It never resumes by itself. The `requestAnimationFrame` loop only runs while playing.
- **Readouts.** Time, locks, best, and the tuner's five signal bars. The LCD line under them is `role="status"`: `LOCK THE SIGNAL · 60 S · PRESS START` / `MATCH THE DIM WAVE · HOLD TO LOCK` / `LOCKED · n` / `PAUSED · SPACE OR TAP TO RESUME`. Game over: `SIGNAL LOST · 7 LOCKS · BEST 9`, `SIGNAL LOST · 9 LOCKS · NEW BEST. THE DIAL IS SMUG`, or `SIGNAL LOST · 0 LOCKS · TRY THE OTHER KNOB`. No line says anything about Mehul.
- **Sound** goes through `lib/sound.ts` and reuses existing tones (`on` at start, `ok` per lock and on a new best, `thunk` at game over). Silent unless the site's switch is on.
- **Reduced motion.** The traces stand still instead of sweeping and the noise is drawn once per target instead of four times a second. The target still drifts, since that is the game. Nothing flashes or shakes in either mode; a lock lights the bar for 450 ms.
- **Resting panel.** Server HTML: two mismatched dot-matrix waves as SVG patterns on the 6 px grid of `.lcd`. The canvas is empty until a round starts.

## Motion rules

One entrance (the name). Everything else is feedback to something the visitor did: press scale 0.97, switch travel, 160 to 200ms ease-out state changes. The palette opens without animation. Nothing fades in on scroll. The reading-progress line is CSS scroll-driven where supported. `prefers-reduced-motion` removes the entrance, the wipe, the colon blink, the progress line and Lenis.

## Without JavaScript

All content, the hero status and every link render as static HTML. The clock falls back to the UTC offset, the letter flip still works on hover (it is CSS), the first OpenArc screenshot stays visible. The dial, sound, palette, invert and everything under "Interactions" need JS; the receipt opener and the game's Start button are hidden until hydration, and the game panel says it needs JavaScript. Screenshots carry a build-time blur placeholder, and the OpenArc gallery mounts its second and third shots only when they are chosen.
