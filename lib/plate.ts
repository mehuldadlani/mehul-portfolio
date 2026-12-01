/* The plate: one tiny store that the shader, the dithered screenshots, the
   control panel and the command palette all read. Changing the ink re-inks
   the whole page (CSS variables on <html>) behind a Bayer wipe. */

export type Ink = { id: string; name: string; c0: string; c1: string; c2: string; paper: string };

/* c0 -> c1 -> c2 is the shader's ramp; the page is printed in the same three
   inks on `paper`. c1 on paper and paper on c1 both clear 4.5:1. */
export const INKS: Ink[] = [
  { id: "cobalt", name: "Cobalt", c0: "#0f1c36", c1: "#265790", c2: "#b8deff", paper: "#f3f6fa" },
  { id: "oxide", name: "Oxide", c0: "#2b100a", c1: "#a8321c", c2: "#ffd0b8", paper: "#faf5f1" },
  { id: "moss", name: "Moss", c0: "#0c2414", c1: "#1e6b3a", c2: "#c4f0b2", paper: "#f4f8f1" },
  { id: "amber", name: "Amber", c0: "#2a1903", c1: "#8a5300", c2: "#ffd887", paper: "#fbf7ec" },
  { id: "toner", name: "Toner", c0: "#111111", c1: "#555555", c2: "#dcdcdc", paper: "#f6f6f4" },
];

export type Plate = { ink: number; levels: number; warp: number; cell: number; negative: boolean };

export const DEFAULTS: Plate = { ink: 0, levels: 4, warp: 3, cell: 2, negative: false };
export const LEVELS = [2, 3, 4, 6];
export const CELLS = [1, 2, 3];

let state: Plate = DEFAULTS;
const subs = new Set<() => void>();

export const getPlate = () => state;
export const getDefaults = () => DEFAULTS;
export function subscribe(fn: () => void) {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/* The four (or n) printed colours for a given ink, same maths as the shader. */
export function rampColors(ink: Ink, levels: number): [number, number, number][] {
  const a = hexToRgb(ink.c0), b = hexToRgb(ink.c1), c = hexToRgb(ink.c2);
  const mix = (x: number[], y: number[], t: number) =>
    x.map((v, i) => Math.round(v + (y[i] - v) * t)) as [number, number, number];
  return Array.from({ length: levels }, (_, i) => {
    const q = i / (levels - 1);
    return q < 0.5 ? mix(a, b, q * 2) : mix(b, c, (q - 0.5) * 2);
  });
}

function paint() {
  const root = document.documentElement;
  const ink = INKS[state.ink];
  if (state.ink === 0) for (const k of ["--c0", "--c1", "--c2", "--paper"]) root.style.removeProperty(k);
  else {
    root.style.setProperty("--c0", ink.c0);
    root.style.setProperty("--c1", ink.c1);
    root.style.setProperty("--c2", ink.c2);
    root.style.setProperty("--paper", ink.paper);
  }
  root.toggleAttribute("data-neg", state.negative);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", state.negative ? ink.c0 : ink.paper);
}

type VTDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };

/* Re-ink the page top to bottom behind a dithered edge. Falls back to an
   instant swap without View Transitions or under reduced motion. */
function wipe(apply: () => void) {
  const doc = document as VTDoc;
  const root = document.documentElement;
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  root.classList.add("wiping");
  const vt = doc.startViewTransition(apply);
  const end = innerHeight + 64;
  vt.ready
    .then(() => {
      // 16px steps keep the Bayer tile registered while the edge moves
      root.animate(
        { "--wipe": ["0px", `${end}px`] } as unknown as Keyframe[],
        { duration: 620, easing: `steps(${Math.ceil(end / 16)}, end)`, pseudoElement: "::view-transition-new(root)", fill: "both" }
      );
    })
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove("wiping")).catch(() => {});
}

export function setPlate(patch: Partial<Plate>) {
  const next = { ...state, ...patch };
  const reink = next.ink !== state.ink || next.negative !== state.negative;
  const commit = () => {
    state = next;
    if (reink) paint();
    subs.forEach((fn) => fn());
  };
  if (reink) wipe(commit);
  else commit();
}

export const resetPlate = () => setPlate(DEFAULTS);
