/* Tiny pixel-art renderer: a sprite is a list of equal-length strings,
   one char per pixel, '.' is transparent. Horizontal runs merge into one
   rect so each sprite stays a handful of nodes. Server-safe. */

export type SpriteMap = readonly string[];
export type Palette = Record<string, string>;

export function Sprite({
  map,
  palette,
  px = 4,
  className,
  label,
}: {
  map: SpriteMap;
  palette: Palette;
  px?: number;
  className?: string;
  label?: string;
}) {
  const w = map[0].length;
  const h = map.length;
  const rects: React.ReactNode[] = [];
  map.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const c = row[x];
      if (c === "." || !palette[c]) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < w && row[x + run] === c) run++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height={1} fill={palette[c]} />);
      x += run;
    }
  });
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w * px}
      height={h * px}
      shapeRendering="crispEdges"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {rects}
    </svg>
  );
}

const K = "#0E0B26";

export const PLAYER: SpriteMap = [
  "..kkkkkk..",
  ".khhhhhhk.",
  "khhhhhhhhk",
  "khsssssshk",
  "kssksskssk",
  "kssssssssk",
  ".kssmmssk.",
  "..kkkkkk..",
  ".kjjjjjjk.",
  "kjjjggjjjk",
  "kjjjjjjjjk",
  ".kbk..kbk.",
  ".kkk..kkk.",
];
export const PLAYER_PAL: Palette = {
  k: K,
  h: "#3B2418",
  s: "#E8A87C",
  m: "#C2214A",
  j: "#FF6B8B",
  g: "#FFC940",
  b: "#2A2370",
};

export const TROPHY: SpriteMap = [
  "..kkkkkkkk..",
  "kkkywyyyykkk",
  "k.kywyyyyk.k",
  "k.kywyyyyk.k",
  ".kkyyyyyykk.",
  "...kyyyyk...",
  "....kyyk....",
  "....kyyk....",
  "...kkyykk...",
  "..kddddddk..",
  "..kkkkkkkk..",
];
export const trophyPal = (tier: "gold" | "silver" | "bronze"): Palette =>
  ({
    gold: { k: K, y: "#FFC940", w: "#FFF3C4", d: "#C98A12" },
    silver: { k: K, y: "#C9CFE0", w: "#FFFFFF", d: "#8A90A8" },
    bronze: { k: K, y: "#E0915A", w: "#FFD2B0", d: "#9C5A2E" },
  })[tier];

export const LOCK: SpriteMap = [
  "..kkkk..",
  ".k....k.",
  ".k....k.",
  "kkkkkkkk",
  "kyyyyyyk",
  "kyykkyyk",
  "kyykkyyk",
  "kyyyyyyk",
  "kkkkkkkk",
];
export const LOCK_PAL: Palette = { k: "#A39BD0", y: "#2A2370" };

export const PHONE: SpriteMap = [
  "kkkkkkkk",
  "ksskkssk",
  "kssssssk",
  "kssssssk",
  "kssssssk",
  "kssssssk",
  "kssssssk",
  "kssssssk",
  "kssssssk",
  "kssssssk",
  "kssksssk",
  "kkkkkkkk",
];
export const PHONE_PAL: Palette = { k: K, s: "#7EE0B0" };

export const ANVIL: SpriteMap = [
  "kkkkkkkkkk..",
  "kssssssssskk",
  ".kkssssssssk",
  "...kssssk...",
  "...kssssk...",
  "..kssssssk..",
  ".kkkkkkkkkk.",
];
export const ANVIL_PAL: Palette = { k: K, s: "#C9C1E6" };

export const ARROW: SpriteMap = [
  "kkkkkkk",
  "kyyyyyk",
  ".kyyyk.",
  "..kyk..",
  "...k...",
];
export const ARROW_PAL: Palette = { k: K, y: "#FFC940" };

export const FLAG: SpriteMap = [
  "kk....",
  "kgggk.",
  "kggggk",
  "kgggk.",
  "kk....",
  "kk....",
  "kk....",
];
export const FLAG_PAL: Palette = { k: K, g: "#7EE0B0" };

export const SKULL: SpriteMap = [
  ".kkkkk.",
  "kwwwwwk",
  "wkwwwkw",
  "wwwkwww",
  ".wkwkw.",
];
export const SKULL_PAL: Palette = { k: K, w: "#F8EED8" };
