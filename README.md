# mehuldadlani.dev

Personal portfolio, presented as a component datasheet: part number MD-2026,
Rev D. Paper white, black ink, one signal green; pinout, ratings tables, a career
timing diagram with a probe, and a print stylesheet that prints like a datasheet.

## Stack

- **Next.js 15** (App Router, fully static prerender) + React 19
- **Tailwind CSS 4** preflight plus hand-written tokens and components (`app/globals.css`)
- No animation library: CSS keyframes and one small client component (`components/timing.tsx`)
- Fonts: IBM Plex Sans, Sans Condensed and Mono via `next/font`

## Content

All copy and data live in `lib/content.ts`. Do not invent figures.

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
