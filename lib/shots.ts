import type { StaticImageData } from "next/image";
import klydoFeed from "@/public/work/klydo-feed.webp";
import klydoSearch from "@/public/work/klydo-search.webp";
import klydoShop from "@/public/work/klydo-shop.webp";
import openarcCmdbar from "@/public/work/openarc-cmdbar-dark.jpg";
import openarcHero from "@/public/work/openarc-hero-dark.jpg";
import openarcSplit from "@/public/work/openarc-split-dark.jpg";

/* Static imports give next/image a build-time blur placeholder, so a
   screenshot that has not arrived yet is never an empty plate.
   Keyed by the src used in lib/content.ts. Server-only: pass the
   string to client components, not this module. */
const files: Record<string, StaticImageData> = {
  "/work/klydo-feed.webp": klydoFeed,
  "/work/klydo-shop.webp": klydoShop,
  "/work/klydo-search.webp": klydoSearch,
  "/work/openarc-hero-dark.jpg": openarcHero,
  "/work/openarc-cmdbar-dark.jpg": openarcCmdbar,
  "/work/openarc-split-dark.jpg": openarcSplit,
};

export const blurFor = (src: string) => files[src]?.blurDataURL;
