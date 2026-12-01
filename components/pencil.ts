/* Pencil mode: doodle on the table. Its own chunk, fetched on the first P.
   Strokes are kept in page coordinates and redrawn as the page scrolls, so a
   doodle stays where it was drawn. Off, the canvas ignores the pointer and
   nothing underneath is blocked. Esc wipes the table. */
import { play } from "@/lib/sound";

type Stroke = { erase: boolean; pts: number[] };

const CAPTION = "Doodles are not part of the contract.";
const STEP = 12;

let canvas: HTMLCanvasElement | null = null;
let bar: HTMLDivElement | null = null;
let caption: HTMLParagraphElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let on = false;
let erasing = false;
let strokes: Stroke[] = [];
let live: Stroke | null = null;
let queued = false;
let before: HTMLElement | null = null;
const key = { x: 0, y: 0, set: false };

function draw() {
  queued = false;
  if (!canvas || !ctx) return;
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, -window.scrollX * dpr, -window.scrollY * dpr);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#fff";
  for (const s of strokes) {
    const p = s.pts;
    ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
    ctx.lineWidth = s.erase ? 26 : 2.5;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    if (p.length === 2) ctx.lineTo(p[0] + 0.01, p[1]);
    for (let i = 2; i < p.length - 2; i += 2) ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    if (p.length > 2) ctx.lineTo(p[p.length - 2], p[p.length - 1]);
    ctx.stroke();
  }
  canvas.dataset.strokes = String(strokes.length);
}

function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(draw);
}

function fit() {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  draw();
}

function say(text: string) {
  if (caption) caption.textContent = text;
}

function sync() {
  if (!canvas || !bar) return;
  canvas.dataset.on = String(on);
  canvas.tabIndex = on ? 0 : -1;
  bar.hidden = !on;
  bar.querySelector('[data-tool="pencil"]')?.setAttribute("aria-pressed", String(!erasing));
  bar.querySelector('[data-tool="eraser"]')?.setAttribute("aria-pressed", String(erasing));
  canvas.dataset.tool = erasing ? "eraser" : "pencil";
}

function wipe() {
  strokes = [];
  live = null;
  key.set = false;
  draw();
}

function setOn(next: boolean) {
  if (!canvas) return;
  if (next === on) return;
  on = next;
  if (on) {
    before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    erasing = false;
    say(CAPTION);
    sync();
    canvas.focus({ preventScroll: true });
  } else {
    sync();
    if (document.activeElement === canvas || bar?.contains(document.activeElement)) before?.focus({ preventScroll: true });
  }
  play("tick");
}

function button(label: string, tool: string, act: () => void) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.dataset.tool = tool;
  b.addEventListener("click", act);
  return b;
}

function build() {
  canvas = document.createElement("canvas");
  canvas.className = "pencil";
  canvas.dataset.qa = "pencil";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Doodle layer. Draw with the pointer or the arrow keys. Escape wipes it.");
  ctx = canvas.getContext("2d");

  bar = document.createElement("div");
  bar.className = "pencil-bar paper";
  bar.dataset.qa = "pencil-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Pencil");
  const row = document.createElement("div");
  row.append(
    button("Pencil", "pencil", () => {
      erasing = false;
      sync();
    }),
    button("Eraser", "eraser", () => {
      erasing = true;
      sync();
    }),
    button("Clear", "clear", () => {
      wipe();
      say("Table wiped. The contract is unchanged.");
    }),
    button("Done", "done", () => setOn(false)),
  );
  caption = document.createElement("p");
  caption.setAttribute("aria-live", "polite");
  caption.dataset.qa = "pencil-caption";
  bar.append(row, caption);
  document.body.append(canvas, bar);

  const at = (e: PointerEvent) => [e.clientX + window.scrollX, e.clientY + window.scrollY];
  canvas.addEventListener("pointerdown", (e) => {
    if (!on || e.button !== 0) return;
    canvas!.setPointerCapture(e.pointerId);
    live = { erase: erasing, pts: at(e) };
    strokes.push(live);
    key.set = false;
    queue();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!live) return;
    for (const c of e.getCoalescedEvents?.() ?? [e]) live.pts.push(...at(c));
    queue();
  });
  const end = () => {
    live = null;
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  /* arrow keys draw too: the pen starts mid-screen and moves 12px a press */
  canvas.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
    if (!on || !d) return;
    e.preventDefault();
    if (!key.set) {
      key.x = window.scrollX + window.innerWidth / 2;
      key.y = window.scrollY + window.innerHeight / 2;
      key.set = true;
      strokes.push({ erase: erasing, pts: [key.x, key.y] });
    }
    key.x += d[0];
    key.y += d[1];
    strokes[strokes.length - 1].pts.push(key.x, key.y);
    queue();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
    if (!on && !strokes.length) return;
    wipe();
    setOn(false);
  });
  window.addEventListener("scroll", () => strokes.length && queue(), { passive: true });
  window.addEventListener("resize", fit);
  fit();
}

export function togglePencil() {
  if (!canvas) build();
  setOn(!on);
}
