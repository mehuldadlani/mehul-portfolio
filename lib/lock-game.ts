/* Lock the signal: the footer game. Plain DOM and canvas, no React,
   loaded on the first press of Start (components/signal-game.tsx).

   A target wave drifts on the dot-matrix screen. The player sets
   frequency and amplitude to match it; holding the match fills the
   lock bar, a full bar is one lock, and each lock makes the next
   target drift faster and pick up noise. One round is 60 seconds. */

import { sound } from "@/lib/sound";

export type Phase = "idle" | "playing" | "paused" | "over";
export type Hud = {
  phase: Phase;
  time: number; // whole seconds left
  locks: number;
  best: number;
  bars: number; // 0..5, signal strength
  line: string;
};
export type Game = { start: () => void; quit: () => void; destroy: () => void };

const ROUND = 60; // seconds
const HOLD = 1.2; // seconds inside the zone for one lock
const TOL = 0.06; // zone radius, in dial units (each dial runs 0..1)
const PITCH = 6; // px between dots, same as the .lcd background
const KEY = "signal:lock-best";
const TAU = Math.PI * 2;

const DIR: Record<string, [number, number]> = {
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
  arrowup: [0, 1],
  w: [0, 1],
  arrowdown: [0, -1],
  s: [0, -1],
};

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export function readBest() {
  try {
    return Number(window.localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

export function overLine(locks: number, best: number, record: boolean) {
  if (locks === 0) return "SIGNAL LOST · 0 LOCKS · TRY THE OTHER KNOB";
  const n = `${locks} ${locks === 1 ? "LOCK" : "LOCKS"}`;
  return record ? `SIGNAL LOST · ${n} · NEW BEST. THE DIAL IS SMUG` : `SIGNAL LOST · ${n} · BEST ${best}`;
}

export function mount(
  surface: HTMLElement,
  canvas: HTMLCanvasElement,
  onHud: (hud: Hud) => void
): Game {
  const g = canvas.getContext("2d")!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  let phase: Phase = "idle";
  let raf = 0;
  let last = 0;
  let cols = 0;
  let rows = 0;

  // the player's two dials, 0..1
  let u = 0.5;
  let v = 0.5;
  // the target: a centre, and a slow orbit around it that widens with each lock
  let cu = 0.5;
  let cv = 0.5;
  let orbit = 0;
  let rate = 0;
  let tu = 0.5;
  let tv = 0.5;
  let clock = 0;
  let sweep = 0; // phase both waves scroll with
  let time = ROUND;
  let locks = 0;
  let best = readBest();
  let hold = 0; // 0..1
  let glow = 0; // seconds the lock bar stays lit after a lock
  let bars = 0;
  let line = "";
  let overAt = 0;
  let noise: number[] = [];
  let noiseAt = 0;

  const held = new Map<string, number>(); // key -> seconds held
  let drag: { id: number; x: number; y: number; u: number; v: number } | null = null;

  const emit = () => onHud({ phase, time: Math.ceil(time), locks, best, bars, line });

  const retarget = () => {
    orbit = Math.min(0.2, 0.03 + locks * 0.018);
    rate = Math.min(1.8, 0.7 + locks * 0.12);
    // somewhere new, never right under the player's dials
    do {
      cu = orbit + Math.random() * (1 - 2 * orbit);
      cv = orbit + Math.random() * (1 - 2 * orbit);
    } while (Math.hypot(cu - u, cv - v) < 0.3);
    clock = Math.random() * 10;
    noiseAt = 0;
  };

  const size = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = surface.clientWidth;
    const h = surface.clientHeight;
    cols = Math.floor(w / PITCH);
    rows = Math.floor(h / PITCH);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (phase !== "idle") draw();
  };

  const dot = (c: number, r: number) => {
    g.moveTo(c * PITCH + 5, r * PITCH + 3);
    g.arc(c * PITCH + 3, r * PITCH + 3, 2, 0, TAU);
  };

  /* one wave across the screen; rows between neighbouring columns are filled so steep slopes stay joined */
  const wave = (freq: number, amp: number, alpha: number, rough: number[] | null) => {
    const mid = Math.floor((rows - 2) / 2);
    const reach = mid - 1;
    g.beginPath();
    let prev = 0;
    for (let c = 0; c < cols; c++) {
      const x = c / (cols - 1) - 0.5;
      let r = Math.round(mid - amp * reach * Math.sin(TAU * freq * x + sweep) + (rough ? rough[c] : 0));
      r = clamp(r, 0, rows - 3);
      if (c === 0) prev = r;
      const step = r > prev ? 1 : -1;
      for (let y = prev === r ? r : prev + step; ; y += step) {
        dot(c, y);
        if (y === r) break;
      }
      prev = r;
    }
    g.fillStyle = `rgb(212 255 58 / ${alpha})`;
    g.fill();
  };

  const draw = () => {
    g.clearRect(0, 0, surface.clientWidth, surface.clientHeight);
    if (cols < 4 || rows < 8) return;
    // dial units to what is drawn: 1 to 4 cycles, 20 to 100 % of the height
    wave(1 + tu * 3, 0.2 + tv * 0.8, 0.45, noise.length === cols ? noise : null);
    wave(1 + u * 3, 0.2 + v * 0.8, 1, null);

    // lock bar along the bottom row
    const lit = glow > 0 ? cols : Math.round(hold * cols);
    g.beginPath();
    for (let c = lit; c < cols; c++) dot(c, rows - 1);
    g.fillStyle = "rgb(212 255 58 / 0.2)";
    g.fill();
    g.beginPath();
    for (let c = 0; c < lit; c++) dot(c, rows - 1);
    g.fillStyle = "rgb(212 255 58)";
    g.fill();
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const run = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const finish = () => {
    stop();
    phase = "over";
    overAt = performance.now();
    time = 0;
    bars = 0;
    hold = 0;
    held.clear();
    drag = null;
    const record = locks > best;
    if (record) {
      best = locks;
      try {
        window.localStorage.setItem(KEY, String(best));
      } catch {
        /* storage blocked: the best lasts until reload */
      }
    }
    line = overLine(locks, best, record);
    sound.play(record ? "ok" : "thunk");
    draw();
    emit();
  };

  function frame(now: number) {
    raf = 0;
    if (phase !== "playing") return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // keys: slow for the first moment so a tap is a fine adjustment, then quick
    for (const [k, t] of held) {
      const [dx, dy] = DIR[k];
      const speed = 0.2 + 0.55 * Math.min(1, t / 0.35);
      u = clamp(u + dx * speed * dt);
      v = clamp(v + dy * speed * dt);
      held.set(k, t + dt);
    }

    clock += dt;
    tu = cu + orbit * Math.sin(rate * clock);
    tv = cv + orbit * Math.cos(rate * 0.73 * clock);
    if (!still.matches) sweep = (sweep + dt * 1.5) % TAU;

    // from the third target on the trace gets rough; redrawn 4 times a second, or once when motion is reduced
    const rough = Math.min(2.2, Math.max(0, locks - 1) * 0.45);
    if (rough === 0) noise = [];
    else if (noise.length !== cols || (!still.matches && clock - noiseAt > 0.25) || noiseAt === 0) {
      noise = Array.from({ length: cols }, () => (Math.random() * 2 - 1) * rough);
      noiseAt = clock;
    }

    const err = Math.hypot(u - tu, v - tv);
    const inZone = err < TOL;
    if (glow > 0) glow -= dt;
    hold = clamp(hold + (inZone ? dt / HOLD : -dt / (HOLD * 2)));

    const nextBars = inZone ? 5 : clamp(4 - Math.ceil((err - TOL) / 0.08), 0, 4);
    const before = Math.ceil(time);
    time -= dt;
    let changed = nextBars !== bars || Math.ceil(time) !== before;
    bars = nextBars;

    if (hold >= 1) {
      locks++;
      hold = 0;
      glow = 0.45;
      line = `LOCKED · ${locks}`;
      sound.play("ok");
      retarget();
      changed = true;
    }

    if (time <= 0) {
      finish();
      return;
    }
    draw();
    if (changed) emit();
    raf = requestAnimationFrame(frame);
  }

  const pause = () => {
    if (phase !== "playing") return;
    stop();
    phase = "paused";
    held.clear();
    drag = null;
    line = "PAUSED · SPACE OR TAP TO RESUME";
    emit();
  };

  const resume = () => {
    if (phase !== "paused") return;
    phase = "playing";
    line = "MATCH THE DIM WAVE · HOLD TO LOCK";
    surface.focus({ preventScroll: true });
    emit();
    run();
  };

  const start = () => {
    stop();
    phase = "playing";
    u = 0.5;
    v = 0.5;
    time = ROUND;
    locks = 0;
    hold = 0;
    glow = 0;
    bars = 0;
    noise = [];
    held.clear();
    drag = null;
    best = readBest();
    line = "MATCH THE DIM WAVE · HOLD TO LOCK";
    retarget();
    tu = cu;
    tv = cv;
    size();
    surface.focus({ preventScroll: true });
    sound.play("on");
    emit();
    run();
  };

  const quit = () => {
    stop();
    phase = "idle";
    held.clear();
    drag = null;
    line = "";
    g.clearRect(0, 0, surface.clientWidth, surface.clientHeight);
    emit();
  };

  /* Keys are only read from the focused screen, and only while a round is
     open. Stopping them there keeps W, A and S from reaching the page's
     single-letter shortcuts. */
  const onKeyDown = (e: KeyboardEvent) => {
    if (phase === "idle" || e.metaKey || e.ctrlKey || e.altKey || e.key === "Tab") return;
    e.stopPropagation();
    const k = e.key.toLowerCase();
    if (k === "escape") {
      quit();
      return;
    }
    if (k === " " || k === "enter") {
      e.preventDefault();
      if (e.repeat) return;
      if (phase === "playing" && k === " ") pause();
      else if (phase === "paused") resume();
      else if (phase === "over" && performance.now() - overAt > 600) start();
      return;
    }
    if (k in DIR) {
      e.preventDefault();
      if (phase === "playing" && !held.has(k)) held.set(k, 0);
    }
  };
  const onKeyUp = (e: KeyboardEvent) => held.delete(e.key.toLowerCase());

  const onDown = (e: PointerEvent) => {
    if (phase !== "playing") return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, u, v };
    try {
      surface.setPointerCapture(e.pointerId);
    } catch {
      /* the pointer is already gone */
    }
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId || phase !== "playing") return;
    // a full sweep of either dial is 260 px of travel, whatever the screen size
    u = clamp(drag.u + (e.clientX - drag.x) / 260);
    v = clamp(drag.v - (e.clientY - drag.y) / 260);
  };
  const onUp = (e: PointerEvent) => {
    if (drag?.id === e.pointerId) drag = null;
  };
  const onClick = () => resume();
  const onBlur = () => pause();
  const onHide = () => {
    if (document.hidden) pause();
  };

  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
  }, { threshold: 0.25 });
  const resized = new ResizeObserver(size);

  surface.addEventListener("keydown", onKeyDown);
  surface.addEventListener("keyup", onKeyUp);
  surface.addEventListener("pointerdown", onDown);
  surface.addEventListener("pointermove", onMove);
  surface.addEventListener("pointerup", onUp);
  surface.addEventListener("pointercancel", onUp);
  surface.addEventListener("click", onClick);
  surface.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onHide);
  seen.observe(surface);
  resized.observe(surface);

  return {
    start,
    quit,
    destroy() {
      stop();
      phase = "idle";
      surface.removeEventListener("keydown", onKeyDown);
      surface.removeEventListener("keyup", onKeyUp);
      surface.removeEventListener("pointerdown", onDown);
      surface.removeEventListener("pointermove", onMove);
      surface.removeEventListener("pointerup", onUp);
      surface.removeEventListener("pointercancel", onUp);
      surface.removeEventListener("click", onClick);
      surface.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onHide);
      seen.disconnect();
      resized.disconnect();
    },
  };
}
