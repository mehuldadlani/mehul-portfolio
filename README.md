# mehuldadlani.dev

Personal portfolio for Mehul Dadlani, product engineer. "Poster" direction: a
stack of typographic posters on a Swiss 12-column grid, set in one variable
grotesk, in paper, black and signal red. See `DESIGN.md` and `PRODUCT.md`.

## Stack

- **Next.js 15** (App Router, fully static prerender) + React 19
- **Tailwind CSS 4** preflight plus plain CSS tokens and poster styles (`app/globals.css`)
- Scroll-driven type in CSS (`animation-timeline: view()`), with a small JS fallback (`components/kinetic.tsx`); full `prefers-reduced-motion` support
- Font: Archivo variable (width and weight axes), self-hosted via `next/font/local`

## Content

All copy and data live in `lib/content.ts`.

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
