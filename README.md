# mehuldadlani.dev

Personal portfolio of Mehul Dadlani, product engineer. Direction "Pocket":
a mobile engineer's portfolio told through a phone. On desktop a CSS-drawn
phone sits sticky beside the page and scrolling drives its screens and its
Dynamic Island; on phones the page itself behaves like an app (large titles,
tab bar, island toasts, share sheet). See `DESIGN.md`.

## Stack

- **Next.js 15** (App Router, fully static prerender) + React 19
- **Tailwind CSS 4** import, with hand-written tokens and components in `app/globals.css`
- No animation library: CSS transitions/keyframes, `clip-path` island morphs, IntersectionObserver scroll-linking
- Fonts: Funnel Display + Funnel Sans via `next/font/google`

## Content

All copy and data live in `lib/content.ts`. `public/llms.txt` is a plain-text summary.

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
