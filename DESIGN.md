# Design

## Concept

"MehulOS 26": the portfolio is an original desktop operating system. Mehul builds OpenArc, a native Mac browser, so a desktop is his home turf. It is not a macOS clone: it has its own wallpaper, icon set, window chrome and name. No Apple marks or assets.

The default state opens one window, "About This Mehul", which is the recruiter path: name, role, one-line positioning, current company, résumé link, email, and the hard numbers as a spec sheet.

## Three layouts, one DOM

| Mode | When | Behaviour |
|---|---|---|
| Document | No JS, crawlers, print | Every window is a section in a single readable column. Dock items are in-page anchors. |
| Desktop | JS on, >= 768px | Fixed menu bar and dock, windows you can open, drag (mouse/pen), focus, minimise, zoom and close. |
| Phone | JS on, < 768px | Home screen: About is a widget, the dock is an app grid, apps open as full-screen sheets. Bugsweeper is a second widget at the end of the page. |

An inline script in `<head>` sets `html[data-js]` before first paint; all window-manager CSS is scoped to it, so there is no flash and no content is ever server-rendered hidden behind JS. Closed windows are `display: none` but stay in the HTML.

## Color

Tokens in `app/globals.css`. Light is the default; dark follows the system and can be forced in System Settings.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--wall` | `#e9e1cf` | `#191815` | Desktop |
| `--paper` | `#fbf8f1` | `#26241f` | Window, menu bar, dock |
| `--paper-2` | `#f1ebdd` | `#302d27` | Title bars, sidebars |
| `--ink` | `#1b1a17` | `#f1ecdf` | Text (16.4:1 / 13.1:1) |
| `--muted` | `#5e5a52` | `#b9b2a3` | Secondary text (>= 5.7:1 on both papers) |
| `--accent` | `#b4351f` | `#f08a68` | Links, primary button (>= 5.1:1) |
| `--edge` | `#1b1a17` | `#060605` | 1.5px outlines on every surface |
| `--w1` `--w2` `--w3` | oxide, mustard, teal | dimmed | Wallpaper arcs and icon tiles only |

Oxide is the only UI accent. Mustard and teal never carry meaning on their own.

## Typography

- **Funnel Display 700**: the name, window headings.
- **Funnel Sans**: all UI and body. Body 15-16px, meta never below 12px.
- **Spline Sans Mono**: Terminal and the kernel panic only (monospace is used for code, not as costume).

## Shape and depth

Every surface (window, dock, notification, menu, button, icon tile) has a 1.5px ink outline and a 9-14px radius. Depth is one soft offset shadow; the front window gets a deeper one. Window controls are three small rounded squares (oxide close, mustard minimise, grey-teal zoom) with glyphs on hover.

Wallpapers are hard-edged shapes drawn with gradients, no images: Arcs (default, a nod to OpenArc), Sunrise, Bands and Plain. They are written against one unit, `--u` (1vmax on the desktop, 1.1px in the Settings thumbnails), so each thumbnail is the real drawing, smaller.

Icons are original SVG: flat tiles, one stroke weight (`components/os/icons.tsx`).

## Motion

- Windows open and close with a 180-220ms opacity + scale(0.96) transition (`@starting-style` + `allow-discrete`), ease-out `cubic-bezier(0.16,1,0.3,1)`.
- One authored moment at load: the Klydo crash notification slides in after the About window settles.
- Late banners: at most two per visit (coffee at 16s, then one of Shorebird / OpenArc tests / notch at 48s), desktop only, each dismissible. A kernel-panic recovery banner is the only extra, and only if you caused it.
- Empty Trash: rows leave with a 45ms stagger (240ms each), then one file restores itself.
- Screen saver: the M tile drifts on two linear transform loops (17s and 11s). It starts after 60s idle on mouse-and-keyboard desktops only, never under reduced motion, and can be switched off in System Settings.
- Bugsweeper has no authored motion beyond a 120ms colour change on a square.
- Phone sheets rise 28px with the iOS drawer curve.
- Dock icons lift 4px on hover (hover-capable pointers only). Buttons press to scale(0.97).
- Dragging writes `translate` directly; no transition while dragging.
- `prefers-reduced-motion`: all durations collapse to 1ms; the screen saver never auto-starts and holds still if started by hand; the panic recovery prints all at once.

## Interaction and accessibility

- Dock buttons are real links (`#experience` etc.); `/#projects` deep-links open the window.
- Opening a window moves focus into it; closing returns focus to its dock item. Esc closes the front window.
- Menus: arrow keys, Esc, outside click. "Restart Career..." is a native modal `<dialog>`.
- Hit targets are >= 44px on phones. 2px accent focus ring everywhere.
- Notifications sit under windows so a banner never blocks an open app.
- Spotlight (Cmd/Ctrl+K, the menu-bar magnifier, or the Search tile on phones) is a combobox over every app, job, project, receipt, award, skill and link, plus a few commands. Arrow keys, Enter, Esc.
- Spotlight, the screen saver and the kernel panic are native modal `<dialog>`s: focus is trapped, the desktop is inert, Esc always exits and focus returns to where it was.
- The Terminal's shell is a separate module fetched on first use. Tab completes only when there is something typed, so an empty prompt never traps keyboard focus.
- Sound is off by default. System Settings has the only switch; effects are synthesised with Web Audio (no audio files).
- The Trash sits on the desktop (bottom left, under the windows) on desktop widths and in the app grid on phones. It is the same list item either way.

## Live and personal data

`lib/live.ts` runs on the server and is cached by Next: the last public GitHub push (hourly, skipping private project names), the notch version on pub.dev (hourly) and, only when `LASTFM_API_KEY` and `LASTFM_USER` are set, the last played track (5 minutes). Any source that fails returns `null` and its row softens or disappears; the build never depends on the network.

It feeds the menu-bar status item, the optional music item, Activity Monitor, one banner and a few Terminal commands. `offClock` in `lib/content.ts` (on repeat, reading, places, rig, hobbies) is empty by default; each slot renders in Activity Monitor only once it is filled.

## Easter eggs

- Terminal: `git log` (work history as commits), `npm test`, `neofetch`, `sudo hire mehul`, `sudo rm -rf /`.
- Konami code anywhere outside a text field: kernel panic, a recovery log that checks every receipt, then a restart.
- "Restart Career…" in the M menu. Empty Trash. The coffee battery.

Rule for all of them: jokes are about the OS conceit, never a new claim about Mehul.

## Bugsweeper (the footer game)

The last window on the page is a small game: a sweeper where the mines are bugs and a flag means "Won't fix". 10 bugs; 9 x 9 on the desktop, 8 x 8 on phones so each square is 44px on a 390px screen.

- **Where it lives.** Stacked document (no JS) and phones: it is the last thing on the page, an inline widget like About, never a sheet. Desktop: a window with a dock tile; under 900px there is no room for a ninth tile, so the icon sits on the desktop bottom right, mirroring the Trash. Spotlight and `open bugsweeper` reach it too.
- **At rest** it is server HTML: a poster board, the pitch and a Play button (hidden without JS, replaced by a note). `components/os/bugsweeper-game.tsx` is fetched on Play.
- **Controls.** Click or tap opens; right-click, long-press (420ms), F or the Flag mode button marks; clicking an open number whose bugs are all marked opens the rest around it. Arrow keys or WASD move a roving focus, Space or Enter opens, Esc quits to the panel (the next Esc closes the window). Keys are only handled while focus is inside the board.
- **Rules.** Bugs are placed after the first move, never on or next to it. The clock stops when the board is off screen, the window is closed or minimised, or the tab is hidden. Best time per board size is kept in `localStorage`.
- **Look.** Unopened squares are `--paper-2` keycaps, open ones `--paper`; 1 is teal, 2 oxide, 3+ ink (the digit carries the meaning, not the colour). The New game button is the app icon and changes mood: ladybird, tick on teal, ladybird on its back on oxide.
- **Accessibility.** `role="grid"` with rows and labelled cells ("2 bugs nearby, row 3 column 4"); the result is announced through one `role="status"` line. No shake, no flashing; the only motion is a 120ms colour change. `touch-action: none` applies to the board only while a round is running.
- **Sound.** Reuses the two existing effects (banner chime on a win, panic tone on a loss), only when Sound is on.

## Z-index

wallpaper -1, notifications 5, desktop Trash 6, windows 10+, dock 400, menu bar 600, phone sheets 700, skip link 900. Dialogs (alert, Spotlight, screen saver, panic) use the browser top layer.
