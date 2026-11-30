# Design: Pocket

## Concept

The portfolio of a mobile engineer, told through a phone. On screens 768px and wider, a large CSS-drawn phone (titanium frame, bezel, side buttons, Dynamic Island cutout) sits sticky beside the page. Each section of the page drives what the phone shows, so scrolling the résumé plays through a set of app screens:

| Section | `data-screen` | Phone shows | Island live activity |
|---|---|---|---|
| Hero | `lock` | Lock screen: IST clock, Screen Time widget, notifications (new job, 100K+ installs, Résumé.pdf) | compact |
| Confido Health | `confido` | Lock screen | "New job: Confido Health 2026" |
| Klydo, 3 steps | `klydo-feed` / `klydo-cats` / `klydo-ship` | Real Klydo screenshots | "Shipping v50…" with progress, then "Shipped v50 ✓" |
| Earlier jobs | `update` | Settings › Software Update: "MehulOS 2026, now running Confido Health" | – |
| OpenArc | `openarc` | Handoff: Mac window + "Continue on Mac" banner | "Handoff: OpenArc on Mac" |
| notch | `notch` | Rings radiating from the cutout; the hardware cutout itself morphs between Dynamic Island, notch and hole-punch (auto-cycles, or use the segmented control in the section) | – |
| ApplyOS | `applyos` | "Your reviewed shortlist is ready" notification | – |
| Awards | `awards` | Each award as a notification | "Battery 12%. Coffee recommended." |
| Contact | `contact` | Share sheet | "hi, recruiter 👋" |

Below 768px the visitor is already holding a phone, so there is no phone-in-a-phone. The page itself behaves like an app: large titles, iOS grouped lists, a compact navigation bar that fades in once the hero title scrolls away, a bottom tab bar (Home, Work, Projects, Awards, Contact) with the active tab tracking scroll, the island as a toast at the top that announces each live activity once, and the contact section styled as a share sheet.

The phone is `aria-hidden`: everything it shows is also in the real HTML content beside it.

## Humour

Dry and clearly labelled. Screen Time ("14h coding, 2m social media", marked "self-reported"), "Your Mehul is up to date", "Battery 12%. Coffee recommended.", and a five-star review from "Mehul's mom" tagged "a joke review, not a real user". Tapping things that are not buttons (the phone screen, the Screen Time card, the review) gives a small haptic-style shake (plus `navigator.vibrate` where supported) and the island says "Scroll to unlock." / "Not a button. Nice try."

## Colour

Light only: a porcelain page, white grouped surfaces, one raspberry accent. The wallpaper (wine to raspberry to tangerine) appears only inside the phone, on avatars and on the notch icon.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--bg` | `#f3f4f7` | Page | – |
| `--surface` | `#ffffff` | Grouped lists, cards, sheet | – |
| `--fill` | `#e8eaef` | Chips, segmented control | – |
| `--ink` | `#0d0e12` | Primary text | 17.5:1 on bg |
| `--muted` | `#525866` | Secondary text | 6.5:1 on bg |
| `--faint` | `#646a78` | Meta, chevrons, inactive tabs | 4.9:1 on bg |
| `--accent` | `#c8175a` | Primary button, active tab, Screen Time bar | 5.1:1 on bg; white on it 5.6:1 |
| `--accent-strong` | `#a3114a` | Text on the accent tint, receipt numbers | > 6:1 |

## Type

Funnel Display (headings, numbers, the lock-screen clock) and Funnel Sans (body, 17px, the iOS body size), both via `next/font/google`. Tabular numerals on every number.

## Motion

One focal moment: the phone rises in on load (760ms, ease-out) and its notifications stack in. After that, motion only reports state: screen crossfades (300ms), the island morphs with `clip-path` on an iOS drawer curve (480ms), the release-train progress bar, the notch rings (paused when that screen is not showing). No rAF loops; the IST clock ticks every 15s. With `prefers-reduced-motion`, transforms, rings and the load animation are off and screens simply crossfade.

## Files

- `components/sections.tsx`: all real content, server-rendered.
- `components/pocket.tsx`: the phone, scroll-linking (IntersectionObserver on `[data-screen]` / `[data-tab]` at the viewport midline), the mobile tab bar, navigation bar and island toast.
- `components/bits.tsx`: copy-email button and the cutout picker (talk to the phone through window events).
- `components/icons.tsx`: one authored SVG icon set.
