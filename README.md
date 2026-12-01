# mehuldadlani.dev

Personal portfolio for Mehul Dadlani, product engineer. The design direction is
"Signal": graphite and paper surfaces, one chartreuse signal colour, a dot-matrix
readout, a dial that reweighs the name, opt-in synthesised UI sound and a ⌘K palette.

## Stack

- **Next.js 15** (App Router, fully static prerender) + React 19
- **Tailwind CSS 4** with tokens in `app/globals.css`
- Fonts via `next/font`: Bricolage Grotesque (display and body), Doto (readouts), Geist Mono (data)
- **Lenis** for smooth wheel scrolling; no other runtime dependencies

## Content

All copy and data live in `lib/content.ts`. `/llms.txt` is generated from the same file.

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
