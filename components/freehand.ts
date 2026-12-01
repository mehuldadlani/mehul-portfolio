/* Freehand tolerance: the footer game. Its own chunk, fetched on the first
   press of "Pick up the pencil". Four shapes are drawn by hand (pointer, or a
   self-propelled pen steered with the arrow keys), each is fitted against the
   ideal and graded on its RMS deviation. Keys are only read while focus is
   inside the sheet, and the frame loop only runs while a sheet is on the clock
   and the game is on screen. */
import { play } from "@/lib/sound";

type Pt = [number, number];
type State = "idle" | "play" | "result" | "over";
type Verdict = { e: number; dev: number; fit: string; at: Pt; label: string };

const MM = 25.4 / 96; // one CSS px, in millimetres
const LIMIT = 20; // seconds per sheet
const SPEED = 80; // keyboard pen, px per second
const TURN = 3.2; // keyboard pen, rad per second
const MIN = 70; // smallest drawing worth inspecting, px
const KEY = "md-freehand";
const STAMPS = ["APPROVED", "REVISE", "REJECTED"];
const TOLERANCE = ["within tolerance", "outside tolerance", "well outside tolerance"];
const TASKS = [
  { name: "Circle", ask: "Draw a circle", lines: ["Round. Suspiciously round.", "Roughly a circle. Roughly.", "Compass privileges revoked."] },
  { name: "Line", ask: "Draw a straight line", lines: ["Straight. The ruler is nervous.", "Straight-ish. The ruler stays employed.", "That line has opinions."] },
  { name: "Right angle", ask: "Draw a right angle", lines: ["Ninety degrees. You could build on it.", "Call it ninety. The set square won't.", "That is an angle. Not the right one."] },
  { name: "Square", ask: "Draw a square", lines: ["Four sides, all on speaking terms.", "A rectangle with ambitions.", "Counted the corners. Lost count."] },
];
const FINAL = ["Drawing set approved. Frame it.", "Revise and resubmit. Bring a ruler.", "Rejected. The table sends its regards."];

/* ---- inspection: fit the ideal shape, measure how far the hand strayed ---- */

const f1 = (n: number) => n.toFixed(1);
const mm = (px: number) => f1(px * MM);
const gradeOf = (score: number) => (score >= 80 ? 0 : score >= 50 ? 1 : 2);

/* evenly spaced points along the stroke, so a slow hand weighs the same as a fast one */
function resample(p: Pt[], step = 4): Pt[] {
  const out: Pt[] = [p[0]];
  let carry = 0;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1];
    const [bx, by] = p[i];
    const d = Math.hypot(bx - ax, by - ay);
    if (!d) continue;
    let t = step - carry;
    for (; t <= d; t += step) out.push([ax + ((bx - ax) * t) / d, ay + ((by - ay) * t) / d]);
    carry = d - (t - step);
  }
  return out;
}

function mean(p: Pt[]): Pt {
  let x = 0;
  let y = 0;
  for (const q of p) {
    x += q[0];
    y += q[1];
  }
  return [x / p.length, y / p.length];
}

/* how many times the stroke goes round a centre: 1 is a closed shape drawn once */
function turns(p: Pt[], [cx, cy]: Pt) {
  let sum = 0;
  let prev = Math.atan2(p[0][1] - cy, p[0][0] - cx);
  for (const q of p) {
    const a = Math.atan2(q[1] - cy, q[0] - cx);
    let d = a - prev;
    if (d > Math.PI) d -= 2 * Math.PI;
    else if (d < -Math.PI) d += 2 * Math.PI;
    sum += d;
    prev = a;
  }
  return Math.abs(sum) / (2 * Math.PI);
}

/* least-squares line through the points (principal axis) */
function line(p: Pt[]) {
  const [cx, cy] = mean(p);
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const q of p) {
    const dx = q[0] - cx;
    const dy = q[1] - cy;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  const th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const ux = Math.cos(th);
  const uy = Math.sin(th);
  let lo = Infinity;
  let hi = -Infinity;
  let ss = 0;
  for (const q of p) {
    const dx = q[0] - cx;
    const dy = q[1] - cy;
    const t = dx * ux + dy * uy;
    ss += (dy * ux - dx * uy) ** 2;
    lo = Math.min(lo, t);
    hi = Math.max(hi, t);
  }
  return { cx, cy, ux, uy, lo, hi, len: hi - lo, ss, rms: Math.sqrt(ss / p.length) };
}

function inspect(task: number, p: Pt[]): Verdict {
  if (task === 0) {
    const c = mean(p);
    const d = p.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1]));
    const r = d.reduce((a, b) => a + b, 0) / d.length;
    const rms = Math.sqrt(d.reduce((a, b) => a + (b - r) ** 2, 0) / d.length);
    return { e: (1.2 * rms) / r + 0.3 * Math.abs(turns(p, c) - 1), dev: rms, fit: `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}"/>`, at: c, label: `Ø ${mm(2 * r)} mm` };
  }

  if (task === 1) {
    const f = line(p);
    const end = (t: number) => `${f1(f.cx + f.ux * t)} ${f1(f.cy + f.uy * t)}`;
    return { e: (4 * f.rms) / Math.max(f.len, 1), dev: f.rms, fit: `<path d="M${end(f.lo)}L${end(f.hi)}"/>`, at: [f.cx - f.uy * 18, f.cy + f.ux * 18], label: `${mm(f.len)} mm` };
  }

  if (task === 2) {
    const a = p[0];
    const b = p[p.length - 1];
    const chord = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // the corner is the point furthest from the line joining the two ends
    let k = 0;
    let far = 0;
    p.forEach((q, j) => {
      const d = chord > 20 ? Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / chord : Math.hypot(q[0] - a[0], q[1] - a[1]);
      if (d > far) {
        far = d;
        k = j;
      }
    });
    if (k < 6 || p.length - k < 7) return { e: 1, dev: line(p).rms, fit: "", at: p[k], label: "no corner found" };
    const fa = line(p.slice(0, k + 1));
    const fb = line(p.slice(k));
    // both leg directions point away from the corner
    const sa = (a[0] - p[k][0]) * fa.ux + (a[1] - p[k][1]) * fa.uy < 0 ? -1 : 1;
    const sb = (b[0] - p[k][0]) * fb.ux + (b[1] - p[k][1]) * fb.uy < 0 ? -1 : 1;
    const ua: Pt = [fa.ux * sa, fa.uy * sa];
    const ub: Pt = [fb.ux * sb, fb.uy * sb];
    const deg = (Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) * 180) / Math.PI;
    const rms = Math.sqrt((fa.ss + fb.ss) / p.length);
    // where the two fitted legs meet
    const det = ua[0] * ub[1] - ua[1] * ub[0];
    const s = Math.abs(det) < 0.05 ? 0 : ((fb.cx - fa.cx) * ub[1] - (fb.cy - fa.cy) * ub[0]) / det;
    const x: Pt = Math.abs(det) < 0.05 ? p[k] : [fa.cx + ua[0] * s, fa.cy + ua[1] * s];
    // the ideal: leg A as drawn, leg B square to it
    const side = -ua[1] * ub[0] + ua[0] * ub[1] < 0 ? -1 : 1;
    const n: Pt = [-ua[1] * side, ua[0] * side];
    const pt = (u: Pt, t: number, v: Pt = [0, 0], w = 0) => `${f1(x[0] + u[0] * t + v[0] * w)} ${f1(x[1] + u[1] * t + v[1] * w)}`;
    return {
      e: (2.5 * rms) / Math.max((fa.len + fb.len) / 2, 1) + Math.abs(deg - 90) / 150,
      dev: rms,
      fit: `<path d="M${pt(ua, fa.len)}L${pt(ua, 0)}L${pt(n, fb.len)}M${pt(ua, 12)}L${pt(ua, 12, n, 12)}L${pt(n, 12)}"/>`,
      at: [x[0] + (ua[0] + n[0]) * 34, x[1] + (ua[1] + n[1]) * 34],
      label: `${f1(deg)}°`,
    };
  }

  const c = mean(p);
  const best = { rms: Infinity, th: 0, a: 1 };
  const tryAt = (th: number) => {
    const cs = Math.cos(th);
    const sn = Math.sin(th);
    let s = 0;
    let s2 = 0;
    for (const q of p) {
      const dx = q[0] - c[0];
      const dy = q[1] - c[1];
      const m = Math.max(Math.abs(dx * cs + dy * sn), Math.abs(dy * cs - dx * sn));
      s += m;
      s2 += m * m;
    }
    const a = s / p.length;
    const rms = Math.sqrt(Math.max(0, s2 / p.length - a * a));
    if (rms < best.rms) Object.assign(best, { rms, th, a });
  };
  for (let d = 0; d < 90; d += 2) tryAt((d * Math.PI) / 180);
  const coarse = best.th;
  for (let d = -2; d <= 2; d += 0.25) tryAt(coarse + (d * Math.PI) / 180);
  const cs = Math.cos(best.th) * best.a;
  const sn = Math.sin(best.th) * best.a;
  const corners = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].map(([i, j]) => `${f1(c[0] + i * cs - j * sn)},${f1(c[1] + i * sn + j * cs)}`);
  return { e: best.rms / best.a + 0.3 * Math.abs(turns(p, c) - 1), dev: best.rms, fit: `<polygon points="${corners.join(" ")}"/>`, at: c, label: `${mm(2 * best.a)} mm sq.` };
}

/* ---- the sheet ---- */

let root: HTMLElement | null = null;
let board!: HTMLElement;
let fit!: SVGGElement;
let stroke!: SVGPolylineElement;
let pen!: SVGGElement;
let ask!: HTMLElement;
let sheet!: HTMLElement;
let clock!: HTMLElement;
let bar!: HTMLElement;
let stamp!: HTMLElement;
let status!: HTMLElement;
let dev!: HTMLElement;
let total!: HTMLElement;
let bestCell!: HTMLElement;
let cells: HTMLElement[] = [];
let startBtn!: HTMLButtonElement;
let nextBtn!: HTMLButtonElement;
let quitBtn!: HTMLButtonElement;

let state: State = "idle";
let task = 0;
let scores: number[] = [];
let left = LIMIT;
let pts: Pt[] = [];
let drawing = false; // a pointer stroke is in progress
let kb: { x: number; y: number; th: number; om: number; bias: number } | null = null; // the keyboard pen, when it is down
const held = { l: false, r: false };
let dirty = false;
let seen = true;
let raf = 0;
let last = 0;
let shown = "";

const say = (text: string) => {
  status.textContent = text;
};

function readBest() {
  try {
    return Number(window.localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

const paused = () => !seen || document.hidden;

function setState(next: State) {
  state = next;
  root!.dataset.state = next;
  startBtn.hidden = next !== "idle";
  quitBtn.hidden = next === "idle";
  nextBtn.hidden = next !== "result" && next !== "over";
  nextBtn.textContent = next === "over" ? "Draw again" : task === TASKS.length - 1 ? "Final inspection" : "Next sheet";
  board.tabIndex = next === "idle" ? -1 : 0;
  if (next === "idle") {
    board.removeAttribute("role");
    board.removeAttribute("aria-label");
  } else {
    board.setAttribute("role", "application");
    board.setAttribute("aria-label", "Drawing sheet");
  }
}

function restPen() {
  pen.setAttribute("transform", `translate(${f1(board.clientWidth * 0.3)} ${f1(board.clientHeight * 0.5)})`);
}

function paint() {
  dirty = false;
  stroke.setAttribute("points", pts.map((q) => `${f1(q[0])},${f1(q[1])}`).join(" "));
  if (kb) pen.setAttribute("transform", `translate(${f1(kb.x)} ${f1(kb.y)}) rotate(${f1((kb.th * 180) / Math.PI)})`);
  const s = `${Math.max(0, Math.ceil(left))} s`;
  if (s !== shown) clock.textContent = shown = s;
  bar.style.transform = `scaleX(${Math.max(0, left / LIMIT).toFixed(4)})`;
}

function frame(now: number) {
  raf = 0;
  if (state !== "play" || paused()) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  left -= dt;
  if (kb) {
    const want = (Number(held.r) - Number(held.l)) * TURN + kb.bias;
    kb.om += (want - kb.om) * Math.min(1, dt / 0.07);
    kb.th += kb.om * dt;
    kb.x += Math.cos(kb.th) * SPEED * dt;
    kb.y += Math.sin(kb.th) * SPEED * dt;
    pts.push([kb.x, kb.y]);
    if (kb.x < 0 || kb.y < 0 || kb.x > board.clientWidth || kb.y > board.clientHeight) {
      paint();
      finish("Ran off the sheet. ");
      if (state !== "play") return;
    }
  }
  paint();
  if (left <= 0) {
    expire();
    return;
  }
  raf = requestAnimationFrame(frame);
}

function run() {
  root!.dataset.paused = String(paused());
  if (raf || state !== "play" || paused()) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

function wipe() {
  pts = [];
  drawing = false;
  kb = null;
  held.l = held.r = false;
  delete root!.dataset.kb;
  fit.innerHTML = "";
  stroke.setAttribute("points", "");
  stamp.hidden = true;
  restPen();
}

function press(grade: number) {
  stamp.textContent = STAMPS[grade];
  stamp.dataset.grade = STAMPS[grade];
  stamp.style.setProperty("--tilt", `${f1(Math.random() * 12 - 6)}deg`);
  stamp.hidden = false;
  stamp.classList.remove("stamp-in");
  void stamp.offsetWidth;
  stamp.classList.add("stamp-in");
}

function deal(n: number) {
  task = n;
  wipe();
  left = LIMIT;
  sheet.textContent = `Sheet ${n + 1} of ${TASKS.length}`;
  ask.textContent = TASKS[n].ask;
  dev.textContent = "–";
  say(`Sheet ${n + 1} of ${TASKS.length}. ${TASKS[n].ask}.`);
  setState("play");
  paint();
  run();
}

function record(score: number, text: string) {
  scores.push(score);
  cells[task].textContent = String(score);
  total.textContent = String(scores.reduce((a, b) => a + b, 0));
  press(gradeOf(score));
  say(text);
  play("stamp");
  kb = null;
  delete root!.dataset.kb;
  setState("result");
}

/* the pen is up: inspect what is on the sheet */
function finish(aside = "") {
  if (state !== "play" || !pts.length) return;
  drawing = false;
  const p = resample(pts);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of p) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  if (p.length < 8 || Math.max(x1 - x0, y1 - y0) < MIN) {
    wipe();
    say("Too small to inspect. Draw it bigger.");
    return;
  }
  const v = inspect(task, p);
  const score = Math.max(0, Math.min(100, Math.round(100 * (1 - v.e / 0.25))));
  const lx = Math.max(44, Math.min(board.clientWidth - 44, v.at[0]));
  const ly = Math.max(74, Math.min(board.clientHeight - 14, v.at[1]));
  fit.innerHTML = `${v.fit}<text x="${f1(lx)}" y="${f1(ly)}" text-anchor="middle">${v.label}</text>`;
  dev.textContent = `±${mm(v.dev)} mm`;
  record(score, `${aside}${TASKS[task].name}: ±${mm(v.dev)} mm, ${TOLERANCE[gradeOf(score)]}. ${TASKS[task].lines[gradeOf(score)]}`);
}

function expire() {
  finish();
  if (state !== "play") return;
  wipe();
  dev.textContent = "–";
  record(0, `${TASKS[task].name}: not submitted. Blank sheet. Bold, but no.`);
}

function over() {
  const sum = scores.reduce((a, b) => a + b, 0);
  const grade = gradeOf(sum / TASKS.length);
  const before = readBest();
  const isBest = sum > before;
  if (isBest) {
    try {
      window.localStorage.setItem(KEY, String(sum));
    } catch {
      /* storage blocked: the best is not kept */
    }
    bestCell.textContent = String(sum);
  }
  wipe();
  dev.textContent = "–";
  sheet.textContent = "Inspection complete";
  ask.textContent = `${sum} / ${TASKS.length * 100}`;
  press(grade);
  say(`Inspection complete: ${sum} of ${TASKS.length * 100}. ${FINAL[grade]} ${isBest ? "New best on file." : `Best on file: ${before}.`}`);
  play(isBest ? "ok" : "stamp");
  setState("over");
}

function fresh() {
  scores = [];
  cells.forEach((c) => (c.textContent = "–"));
  total.textContent = "0";
  deal(0);
}

function advance() {
  if (state === "result") {
    if (task < TASKS.length - 1) deal(task + 1);
    else over();
  } else if (state === "over") fresh();
  if (state !== "idle") board.focus({ preventScroll: true });
}

function quit() {
  if (state === "idle") return;
  const inside = root!.contains(document.activeElement);
  cancelAnimationFrame(raf);
  raf = 0;
  wipe();
  task = 0;
  left = LIMIT;
  sheet.textContent = `Sheet 1 of ${TASKS.length}`;
  ask.textContent = TASKS[0].ask;
  dev.textContent = total.textContent = "–";
  cells.forEach((c) => (c.textContent = "–"));
  setState("idle");
  paint();
  say("Pencil down. The sheet stays blank.");
  if (inside) startBtn.focus({ preventScroll: true });
}

function build(el: HTMLElement) {
  root = el;
  const $ = <T extends Element = HTMLElement>(k: string) => el.querySelector<T>(`[data-fh="${k}"]`)!;
  board = $("board");
  ask = $("ask");
  sheet = $("sheet");
  clock = $("clock");
  bar = $("bar");
  stamp = $("stamp");
  status = $("status");
  dev = $("dev");
  total = $("total");
  bestCell = $("best");
  startBtn = $<HTMLButtonElement>("start");
  cells = [...el.querySelectorAll<HTMLElement>('[data-fh="cell"]')];

  const ink = $<SVGSVGElement>("ink");
  ink.innerHTML = '<g class="fh-fit"></g><polyline class="fh-stroke"/><g class="fh-pen"><circle r="5"/><path d="M0 0h15"/></g>';
  [fit, stroke, pen] = [...ink.children] as [SVGGElement, SVGPolylineElement, SVGGElement];

  const button = (name: string, cls: string, act: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.dataset.fh = name;
    b.dataset.qa = `fh-${name}`;
    b.hidden = true;
    b.addEventListener("click", act);
    return b;
  };
  nextBtn = button("next", "btn btn-redline", advance);
  quitBtn = button("quit", "btn", quit);
  quitBtn.textContent = "Quit";
  $("actions").append(nextBtn, quitBtn);

  /* pointer: mouse, pen or finger draws directly on the sheet */
  const at = (e: PointerEvent): Pt => {
    const r = board.getBoundingClientRect();
    return [Math.max(0, Math.min(board.clientWidth, e.clientX - r.left - board.clientLeft)), Math.max(0, Math.min(board.clientHeight, e.clientY - r.top - board.clientTop))];
  };
  board.addEventListener("pointerdown", (e) => {
    if (state !== "play" || e.button !== 0 || drawing) return;
    e.preventDefault();
    board.focus({ preventScroll: true });
    board.setPointerCapture(e.pointerId);
    wipe();
    drawing = true;
    pts = [at(e)];
    dirty = true;
    play("tick");
  });
  board.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    for (const c of e.getCoalescedEvents?.() ?? [e]) pts.push(at(c));
    if (!dirty) {
      dirty = true;
      requestAnimationFrame(() => dirty && paint());
    }
  });
  const lift = () => {
    if (drawing) finish();
  };
  board.addEventListener("pointerup", lift);
  board.addEventListener("pointercancel", lift);

  /* keyboard: only while focus is inside the sheet and a round is on */
  el.addEventListener("keydown", (e) => {
    if (state === "idle" || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      quit();
      return;
    }
    if (k === " " || k === "Enter") {
      if (e.target instanceof HTMLButtonElement) return; // the button does its own thing
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (state !== "play") advance();
      else if (kb) finish();
      else if (!drawing) {
        wipe();
        kb = { x: board.clientWidth * 0.3, y: board.clientHeight * 0.5, th: 0, om: 0, bias: (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.06) };
        pts = [[kb.x, kb.y]];
        root!.dataset.kb = "down";
        play("tick");
      }
      return;
    }
    if (state !== "play") return;
    const side = k === "ArrowLeft" || k === "a" || k === "A" ? "l" : k === "ArrowRight" || k === "d" || k === "D" ? "r" : null;
    if (side) held[side] = true;
    if (side || k === "ArrowUp" || k === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
    }
  });
  el.addEventListener("keyup", (e) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") held.l = false;
    if (k === "ArrowRight" || k === "d" || k === "D") held.r = false;
  });
  el.addEventListener("focusout", (e) => {
    if (el.contains(e.relatedTarget as Node | null)) return;
    held.l = held.r = false;
    if (kb) finish();
  });

  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    run();
  }).observe(el);
  document.addEventListener("visibilitychange", run);
}

export function begin(el: HTMLElement) {
  if (root !== el) build(el);
  if (state !== "idle") return;
  fresh();
  board.focus({ preventScroll: true });
}
