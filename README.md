# mehuldadlani.dev

Personal portfolio for Mehul Dadlani, product engineer. The site is "MehulOS 26":
a small original desktop OS with a menu bar, a dock and draggable windows. On
phones it becomes a home screen with app sheets; without JavaScript it is a
plain stacked document.

## Stack

- **Next.js 15** (App Router, fully static prerender) + React 19
- **Tailwind CSS 4** for the reset; the OS itself is hand-written CSS in `app/globals.css`
- No animation or UI libraries. The window manager is `components/os/` (about 600 lines)
- Fonts via `next/font`: Funnel Display, Funnel Sans, Spline Sans Mono

## Content

All copy and data live in `lib/content.ts`. The OS jokes (Trash contents,
terminal replies, notifications) live next to the components that show them.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run build      # production build (the deploy gate)
```

## Deploy

Pushing `main` deploys to Vercel. Design system and brand rules are documented
in `DESIGN.md` and `PRODUCT.md`.
