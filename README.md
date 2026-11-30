# mehuldadlani.dev

Personal portfolio of Mehul Dadlani, product engineer. "Editorial Folio": a
printed-magazine layout on warm paper, Fraunces + Schibsted Grotesk,
one Klein Blue accent and one dark spread.

## Stack

- **Next.js 15** (App Router, fully static prerender) + React 19
- **Tailwind CSS 4** (preflight) + hand-written tokens and styles in `app/globals.css`
- CSS-first motion (keyframes, transitions, scroll-driven animation); small
  client components for the index cursor preview, the edition toggle + IST
  clock, and Lenis smooth scroll (off under reduced motion)
- Fonts via `next/font/google`: Fraunces, Schibsted Grotesk, IBM Plex Mono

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
