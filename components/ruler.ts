/* The ruler. Hold Shift and move the pointer: a drafting dimension measures
   whatever is underneath, in real pixels. Loaded on the first Shift press,
   fine pointers only. No React: one fixed layer and two reused dimension lines. */

const SELECTOR = 'h1,h2,h3,h4,p,a,button,img,.spec,.sheet,[data-cell],[data-qa="stamp"]';

let layer: HTMLDivElement | null = null;
let hDim: HTMLElement, vDim: HTMLElement, wLabel: HTMLElement, hLabel: HTMLElement, quip: HTMLElement;
let x = 0;
let y = 0;
let raf = 0;

function build() {
  layer = document.createElement("div");
  layer.className = "ruler";
  layer.dataset.qa = "ruler";
  layer.setAttribute("aria-hidden", "true");
  layer.hidden = true;
  const dim = (extra: string, label: string) =>
    `<div class="dim ${extra}"><span class="dim-arrow"></span><span class="dim-rule"></span><span class="dim-label">${label}</span><span class="dim-rule"></span><span class="dim-arrow end"></span></div>`;
  layer.innerHTML = dim("", '<b data-qa="ruler-w"></b><i data-qa="ruler-quip"></i>') + dim("dim-v", '<b data-qa="ruler-h"></b>');
  document.body.append(layer);
  [hDim, vDim] = layer.children as unknown as HTMLElement[];
  wLabel = layer.querySelector('[data-qa="ruler-w"]')!;
  hLabel = layer.querySelector('[data-qa="ruler-h"]')!;
  quip = layer.querySelector('[data-qa="ruler-quip"]')!;
}

function answer(el: Element, r: DOMRect) {
  if (el.matches("h1")) return "yes, it's big";
  if (el.matches('[data-qa="stamp"]')) return "ink bleed within tolerance";
  if (el.matches("[data-ruler-hint]")) return "stop measuring the instructions";
  if (el.matches(".drag .spec")) return "not to scale";
  if (el.matches("a,button") && Math.round(r.height) === 44) return "44 px. thumb approved.";
  return "";
}

const busy = () => {
  const a = document.activeElement;
  return !!document.querySelector("dialog[open]") || (a instanceof HTMLElement && (a.matches("input,textarea,select") || a.isContentEditable));
};

function hide() {
  cancelAnimationFrame(raf);
  if (layer) layer.hidden = true;
}

function measure() {
  if (!layer || busy()) return hide();
  const el = document.elementFromPoint(x, y)?.closest(SELECTOR);
  if (!el) return hide();
  const r = el.getBoundingClientRect();
  const say = answer(el, r);
  wLabel.textContent = `${Math.round(r.width)} px`;
  hLabel.textContent = `${Math.round(r.height)} px`;
  quip.textContent = say;
  // above the element and on its right; flipped when there is no room
  const lift = say ? 42 : 26;
  const top = r.top - lift < 2 ? r.bottom + 4 : r.top - lift;
  hDim.dataset.below = String(r.top - lift < 2);
  hDim.style.width = `${r.width}px`;
  hDim.style.transform = `translate(${r.left}px, ${top}px)`;
  const left = r.right + 30 > window.innerWidth ? r.left - 28 : r.right + 6;
  vDim.dataset.left = String(r.right + 30 > window.innerWidth);
  vDim.style.height = `${r.height}px`;
  vDim.style.transform = `translate(${left}px, ${r.top}px)`;
  layer.hidden = false;
}

const queue = () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(measure);
};

export function startRuler(px: number, py: number, held: boolean) {
  if (layer) return;
  build();
  x = px;
  y = py;
  window.addEventListener(
    "pointermove",
    (e) => {
      x = e.clientX;
      y = e.clientY;
      if (e.shiftKey) queue();
      else if (!layer!.hidden) hide();
    },
    { passive: true },
  );
  window.addEventListener("keydown", (e) => e.key === "Shift" && !e.repeat && queue());
  window.addEventListener("keyup", (e) => e.key === "Shift" && hide());
  window.addEventListener("blur", hide);
  window.addEventListener("scroll", () => !layer!.hidden && queue(), { passive: true });
  document.addEventListener("visibilitychange", hide);
  if (held) queue();
}
