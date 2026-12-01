/* Threshold: the footer game. The hero shader's look (value noise, Bayer
   8x8, the ink ramp) as a side-scrolling playfield on a 2D canvas. Steer the
   light along the dark band, collect bits, stay out of the highlights.
   Loaded on first play; no dependencies. */
import { INKS, getPlate, hexToRgb, rampColors } from "@/lib/plate";

export type Hud = { bits: number; left: number; exposure: number; paused: boolean };
export type Result = { bits: number; of: number; clipped: boolean };
export type Game = { stop: () => void; key: (code: string, down: boolean) => boolean; setFocus: (on: boolean) => void };

const CELL = 4; // css px per cell
const ROUND = 60; // seconds
const GAP = 34; // cells between bits

function hash(ix: number, iy: number) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
}
const fbm = (x: number, y: number) => 0.62 * vnoise(x, y) + 0.38 * vnoise(x * 2.3 + 7.1, y * 2.3 + 3.3);

const B8 = (() => {
  const out = new Float32Array(64);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      let v = 0;
      for (let bit = 0; bit < 3; bit++) {
        const xb = (x >> bit) & 1, yb = (y >> bit) & 1;
        v = v * 4 + ((xb ^ yb) * 2 + yb);
      }
      out[y * 8 + x] = (v + 0.5) / 64;
    }
  return out;
})();

export function startGame(
  canvas: HTMLCanvasElement,
  onHud: (h: Hud) => void,
  onOver: (r: Result) => void
): Game {
  const ctx = canvas.getContext("2d")!;
  let cols = 0, rows = 0;
  let img: ImageData | null = null;
  function size() {
    cols = Math.max(40, Math.round(canvas.clientWidth / CELL));
    rows = Math.max(40, Math.round(canvas.clientHeight / CELL));
    canvas.width = cols;
    canvas.height = rows;
    img = ctx.createImageData(cols, rows);
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);

  const ink = INKS[getPlate().ink];
  const ramp = rampColors(ink, 4);
  const paper = hexToRgb(ink.paper), dark = hexToRgb(ink.c0);

  /* world */
  let t = 0; // seconds played
  let sx = 0; // scroll, in cells
  let bits = 0, exposure = 0;
  const taken = new Set<number>();
  const pl = { x: cols * 0.22, y: rows * 0.5 };
  const keys: Record<string, boolean> = {};
  let drag: { dx: number; dy: number } | null = null;
  let target: { x: number; y: number } | null = null;

  const speed = () => 22 + 18 * (t / ROUND);
  const half = () => rows * (0.27 - 0.11 * (t / ROUND));
  const mid = (wx: number) => rows * (0.5 + 0.24 * Math.sin(wx * 0.031) + 0.11 * Math.sin(wx * 0.077 + 1.7));
  const bitY = (k: number) => mid(k * GAP) + half() * 0.5 * Math.sin(k * 2.4);
  function tone(x: number, y: number) {
    const wx = x + sx;
    const d = Math.abs(y - mid(wx)) / half();
    const e = Math.min(1, Math.max(0, (d - 0.75) / 0.75));
    return 0.36 * fbm(wx * 0.07, y * 0.07 + t * 0.12) + 0.64 * e * e * (3 - 2 * e);
  }

  function step(dt: number) {
    t += dt;
    sx += speed() * dt;
    const kx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), ky = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (kx || ky) target = null;
    pl.x += kx * 46 * dt;
    pl.y += ky * 62 * dt;
    if (target) {
      pl.x += (target.x - pl.x) * Math.min(1, dt * 18);
      pl.y += (target.y - pl.y) * Math.min(1, dt * 18);
    }
    pl.x = Math.min(cols - 4, Math.max(3, pl.x));
    pl.y = Math.min(rows - 4, Math.max(3, pl.y));

    exposure += tone(pl.x, pl.y) > 0.58 ? dt * 0.75 : -dt * 0.2;
    exposure = Math.max(0, exposure);

    const k0 = Math.floor((sx + pl.x) / GAP);
    for (const k of [k0, k0 + 1]) {
      if (k < 2 || taken.has(k)) continue;
      if (Math.hypot(k * GAP - sx - pl.x, bitY(k) - pl.y) < 4.5) {
        taken.add(k);
        bits++;
      }
    }
  }

  function put(x: number, y: number, c: number[]) {
    if (x < 0 || y < 0 || x >= cols || y >= rows || !img) return;
    const i = (y * cols + x) * 4;
    img.data[i] = c[0];
    img.data[i + 1] = c[1];
    img.data[i + 2] = c[2];
  }

  function draw() {
    if (!img) return;
    const px = img.data;
    const R = 13;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        let v = tone(x, y);
        // the light clears the dither around it, like the mouse does upstairs
        const dx = x - pl.x, dy = y - pl.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const f = 1 - Math.sqrt(d2) / R;
          v -= 0.45 * f * f;
        }
        const q = Math.min(3, Math.max(0, Math.floor(v * 3 + B8[(y & 7) * 8 + (x & 7)])));
        const c = ramp[q], i = (y * cols + x) * 4;
        px[i] = c[0];
        px[i + 1] = c[1];
        px[i + 2] = c[2];
        px[i + 3] = 255;
      }
    // bits: 5x5 paper squares with a dark core
    const kFirst = Math.max(2, Math.floor(sx / GAP));
    for (let k = kFirst; k * GAP - sx < cols + 3; k++) {
      if (taken.has(k)) continue;
      const bx = Math.round(k * GAP - sx), by = Math.round(bitY(k));
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++) put(bx + i, by + j, Math.max(Math.abs(i), Math.abs(j)) === 1 ? dark : paper);
    }
    // the light: a paper disc with a dark rim
    const cx = Math.round(pl.x), cy = Math.round(pl.y);
    for (let j = -4; j <= 4; j++)
      for (let i = -4; i <= 4; i++) {
        const d = Math.hypot(i, j);
        if (d <= 4.2) put(cx + i, cy + j, d > 3 ? dark : paper);
      }
    ctx.putImageData(img, 0, 0);
  }

  /* pointer: drag anywhere, the light keeps its offset from the finger */
  const cell = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * cols, y: ((e.clientY - r.top) / r.height) * rows };
  };
  const down = (e: PointerEvent) => {
    const p = cell(e);
    drag = { dx: pl.x - p.x, dy: pl.y - p.y };
    canvas.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const p = cell(e);
    target = { x: p.x + drag.dx, y: p.y + drag.dy };
  };
  const up = () => {
    drag = null;
    target = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  // test hook: jump to the last second of the round
  const skip = () => {
    t = ROUND - 1;
  };
  canvas.addEventListener("threshold:skip", skip);

  /* loop: runs only while visible, focused and not over */
  let raf = 0, prev = 0, done = false;
  let visible = true, focused = true, hudAt = 0;
  const running = () => !done && visible && focused && !document.hidden;
  const hud = () => onHud({ bits, left: Math.max(0, Math.ceil(ROUND - t)), exposure: Math.min(1, exposure), paused: !running() });
  function frame(now: number) {
    raf = 0;
    if (!running()) return hud();
    const dt = prev ? Math.min(0.05, (now - prev) / 1000) : 0;
    prev = now;
    step(dt);
    draw();
    if (exposure >= 1 || t >= ROUND) {
      done = true;
      hud();
      return onOver({ bits, of: Math.max(0, Math.floor((sx + pl.x) / GAP) - 1), clipped: exposure >= 1 });
    }
    if (now - hudAt > 120) {
      hudAt = now;
      hud();
    }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && running()) {
      prev = 0;
      raf = requestAnimationFrame(frame);
    } else if (!running()) hud();
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    kick();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", kick);
  draw();
  kick();

  const MAP: Record<string, string> = {
    ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
    ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  };
  return {
    key(code, isDown) {
      const k = MAP[code];
      if (!k) return false;
      keys[k] = isDown;
      return true;
    },
    setFocus(on) {
      focused = on;
      if (!on) for (const k in keys) keys[k] = false;
      kick();
    },
    stop() {
      done = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", kick);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("threshold:skip", skip);
    },
  };
}
