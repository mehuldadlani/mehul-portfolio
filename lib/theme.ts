/* Invert: swaps the graphite and paper surfaces. Stored in localStorage
   and applied before paint by the inline script in app/layout.tsx. */

const KEY = "signal:flip";
const listeners = new Set<() => void>();

export const FLIP_BOOT = `try{if(localStorage.getItem("${KEY}")==="on")document.documentElement.dataset.flip=""}catch(e){}`;

const flipped = () => "flip" in document.documentElement.dataset;

function apply(on: boolean) {
  const root = document.documentElement;
  if (on) root.dataset.flip = "";
  else delete root.dataset.flip;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", on ? "#ecebe6" : "#0e0e0f");
  listeners.forEach((fn) => fn());
}

export const theme = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  getSnapshot: flipped,
  getServerSnapshot: () => false,
  /* origin: where the wipe starts, in viewport px */
  toggle(origin?: { x: number; y: number }) {
    const next = !flipped();
    try {
      window.localStorage.setItem(KEY, next ? "on" : "off");
    } catch {
      /* ignore */
    }
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || typeof document.startViewTransition !== "function") {
      apply(next);
      return;
    }
    root.style.setProperty("--wipe-x", `${origin?.x ?? window.innerWidth / 2}px`);
    root.style.setProperty("--wipe-y", `${origin?.y ?? 0}px`);
    document.startViewTransition(() => apply(next));
  },
};
