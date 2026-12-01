/* Reviewer's markup: red-pen notes and marks over the drawing. Off by default,
   remembered for the tab only. */

const KEY = "md-markup";
const listeners = new Set<() => void>();
let io: IntersectionObserver | null = null;

export function subscribeMarkup(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export const isMarkup = () => document.documentElement.hasAttribute("data-markup");

/* marks near the viewport draw in document order, 60ms apart; the rest
   draw when they are scrolled to */
export function drawMarks() {
  const marks = [...document.querySelectorAll<HTMLElement>('[data-qa="mark"]')];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    marks.forEach((m) => (m.dataset.drawn = ""));
    return;
  }
  io?.disconnect();
  io = new IntersectionObserver(
    (entries) => {
      let i = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const m = e.target as HTMLElement;
        m.style.setProperty("--d", `${i++ * 60}ms`);
        m.dataset.drawn = "";
        io?.unobserve(m);
      }
    },
    { rootMargin: "120px" },
  );
  marks.forEach((m) => io!.observe(m));
}

export function toggleMarkup() {
  const root = document.documentElement;
  const next = !isMarkup();
  const apply = () => {
    if (next) root.setAttribute("data-markup", "");
    else {
      root.removeAttribute("data-markup");
      io?.disconnect();
      io = null;
      document.querySelectorAll<HTMLElement>('[data-qa="mark"]').forEach((m) => delete m.dataset.drawn);
    }
    try {
      if (next) window.sessionStorage.setItem(KEY, "1");
      else window.sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l());
    if (next) drawMarks();
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) return apply();
  // notes are in the flow, so the page grows; a short crossfade makes that read as intended
  root.dataset.vt = "markup";
  document.startViewTransition(apply).finished.finally(() => delete root.dataset.vt);
}

/* runs before paint so a tab that had markup on reloads with it on */
export const markupBootScript = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.setAttribute("data-markup","")}catch(e){}`;
