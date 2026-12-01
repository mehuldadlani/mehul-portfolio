// Contrast check for every ink in lib/plate.ts: `node scripts/contrast.mjs`
import fs from "node:fs";
const src = fs.readFileSync("lib/plate.ts", "utf8");
const inks = [...src.matchAll(/id: "(\w+)".*?c0: "(#\w+)", c1: "(#\w+)", c2: "(#\w+)", paper: "(#\w+)"/g)];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c) => c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(2); };
const mix = (a, b, t) => a.map((v, i) => Math.round(v * t + b[i] * (1 - t)));
let bad = 0;
for (const [, id, c0, c1, c2, paper] of inks) {
  const [a, b, c, p] = [c0, c1, c2, paper].map(rgb);
  const rows = {
    "fg/bg": cr(a, p), "accent/bg": cr(b, p), "muted/bg": cr(mix(a, p, 0.72), p), "fg/tint": cr(a, c), "accent/tint": cr(b, c),
    "neg accent/bg": cr(c, a), "neg muted/bg": cr(mix(p, a, 0.74), a), "neg fg/tint": cr(p, b), "muted/tint": cr(mix(a, p, 0.72), c),
  };
  for (const v of Object.values(rows)) if (v < 4.5) bad++;
  console.log(id.padEnd(7), Object.entries(rows).map(([k, v]) => `${k} ${v}`).join("  "));
}
console.log(bad ? `${bad} pair(s) under 4.5:1` : "all pairs >= 4.5:1");
