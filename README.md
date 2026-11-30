# mehuldadlani.dev

Personal portfolio of Mehul Dadlani, product engineer. "Editorial Folio": a
printed-magazine layout on warm paper, Instrument Serif + Schibsted Grotesk,
one Klein Blue accent and one dark spread.

## Stack

- **Next.js 15** (App Router, fully static prerender) + React 19
- **Tailwind CSS 4** (preflight) + hand-written tokens and styles in `app/globals.css`
- CSS-only motion (keyframes, transitions, scroll-driven animation), one tiny
  client component for the project-index cursor preview
- Fonts via `next/font/google`: Instrument Serif, Schibsted Grotesk, JetBrains Mono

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
