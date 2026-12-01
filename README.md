# mehuldadlani.dev

Personal portfolio of Mehul Dadlani, product engineer. A light, dithered
"print" site built around the WebGL dither shader from the previous version:
the page is printed in the shader's three inks, and every other tone is a
Bayer pattern.

## Stack

- **Next.js 15** (App Router, static prerender with hourly revalidation) + React 19
- **Tailwind CSS 4** with tokens in `app/globals.css`
- **Raw WebGL** dither shader (fbm noise + Bayer 8x8, `components/dither-shader.tsx`), no animation or 3D libraries
- Fonts via `next/font`: Anybody, Schibsted Grotesk, Azeret Mono

## Content

All copy and data live in `lib/content.ts`. The "Right now" panel fetches the
latest public GitHub activity and the notch version server-side (revalidated
hourly) and drops a cell when its feed is unavailable. Optional last.fm: see
`.env.example`.

`node scripts/dither-assets.mjs` regenerates the committed dither assets
(poster masks, ramp tile, icon). `node scripts/contrast.mjs` checks every ink
set.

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
