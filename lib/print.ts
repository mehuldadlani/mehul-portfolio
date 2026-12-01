/* Which print of the drawing is on the table: cyanotype (default) or vellum. */

const KEY = "md-print";
const listeners = new Set<() => void>();

export function subscribePrint(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export const isVellum = () => document.documentElement.dataset.print === "vellum";

export function togglePrint(from?: { x: number; y: number }) {
  const root = document.documentElement;
  const apply = () => {
    const next = !isVellum();
    if (next) root.dataset.print = "vellum";
    else delete root.dataset.print;
    try {
      window.localStorage.setItem(KEY, next ? "vellum" : "cyanotype");
    } catch {
      /* ignore */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next ? "#f2efe6" : "#14438f");
    listeners.forEach((l) => l());
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) return apply();
  root.style.setProperty("--wipe-x", `${from?.x ?? window.innerWidth / 2}px`);
  root.style.setProperty("--wipe-y", `${from?.y ?? 0}px`);
  document.startViewTransition(apply);
}

/* runs before paint so a saved choice never flashes the other print */
export const printBootScript = `try{if(localStorage.getItem("${KEY}")==="vellum")document.documentElement.dataset.print="vellum"}catch(e){}`;
