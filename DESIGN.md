# Design

## Concept

"MehulOS 26": the portfolio is an original desktop operating system. Mehul builds OpenArc, a native Mac browser, so a desktop is his home turf. It is not a macOS clone: it has its own wallpaper, icon set, window chrome and name. No Apple marks or assets.

The default state opens one window, "About This Mehul", which is the recruiter path: name, role, one-line positioning, current company, résumé link, email, and the hard numbers as a spec sheet.

## Three layouts, one DOM

| Mode | When | Behaviour |
|---|---|---|
| Document | No JS, crawlers, print | Every window is a section in a single readable column. Dock items are in-page anchors. |
| Desktop | JS on, >= 768px | Fixed menu bar and dock, windows you can open, drag (mouse/pen), focus, minimise, zoom and close. |
| Phone | JS on, < 768px | Home screen: About is a widget, the dock is an app grid, apps open as full-screen sheets. |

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
- **Spline Sans Mono**: Terminal only (monospace is used for code, not as costume).

## Shape and depth

Every surface (window, dock, notification, menu, button, icon tile) has a 1.5px ink outline and a 9-14px radius. Depth is one soft offset shadow; the front window gets a deeper one. Window controls are three small rounded squares (oxide close, mustard minimise, grey-teal zoom) with glyphs on hover.

Wallpaper is two sets of hard-edged concentric arcs drawn with `radial-gradient` (a nod to OpenArc). No images.

Icons are original SVG: flat tiles, one stroke weight (`components/os/icons.tsx`).

## Motion

- Windows open and close with a 180-220ms opacity + scale(0.96) transition (`@starting-style` + `allow-discrete`), ease-out `cubic-bezier(0.16,1,0.3,1)`.
- One authored moment at load: the Klydo crash notification slides in after the About window settles.
- Phone sheets rise 28px with the iOS drawer curve.
- Dock icons lift 4px on hover (hover-capable pointers only). Buttons press to scale(0.97).
- Dragging writes `translate` directly; no transition while dragging.
- `prefers-reduced-motion`: all durations collapse to 1ms.

## Interaction and accessibility

- Dock buttons are real links (`#experience` etc.); `/#projects` deep-links open the window.
- Opening a window moves focus into it; closing returns focus to its dock item. Esc closes the front window.
- Menus: arrow keys, Esc, outside click. "Restart Career..." is a native modal `<dialog>`.
- Hit targets are >= 44px on phones. 2px accent focus ring everywhere.
- Notifications sit under windows so a banner never blocks an open app.

## Z-index

wallpaper -1, notifications 5, windows 10+, dock 400, menu bar 600, phone sheets 700, skip link 900.
