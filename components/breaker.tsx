"use client";

/* Credits Breaker: the footer's bonus stage. The stack list in the
   credits is the brick wall. The bricks stay real DOM text (the game
   measures them and hides the broken ones); the canvas on top only draws
   the paddle, the ball and the pixel bits. Loaded on the first press of
   Start. The loop runs only while playing: it stops on pause, when the
   panel is off-screen, when the tab is hidden or when focus leaves. */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { store } from "@/lib/arcade-store";
import { sfx } from "@/lib/sfx";

const INK = "#1b1645";
const HOT = "#c2214a";
const ROUND = 90; // seconds
const R = 4; // half the ball
const PAD_H = 8;
const PAD_GAP = 18; // paddle top, from the bottom of the field

type Brick = { el: HTMLElement; x: number; y: number; w: number; h: number; hp: number; boss: boolean };
type Bit = { x: number; y: number; vx: number; vy: number; life: number; hot: boolean };
type Phase = "playing" | "paused" | "won" | "lost" | "time";
type Game = {
  w: number;
  h: number;
  px: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  stuck: boolean;
  score: number;
  lives: number;
  time: number;
  left: number;
  bricks: Brick[];
  bits: Bit[];
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const padW = (w: number) => clamp(w * 0.17, 64, 112);
const speedOf = (g: Game) => 250 + 130 * (1 - g.left / Math.max(1, g.bricks.length));
const useArcade = () => useSyncExternalStore(store.subscribe, store.get, store.server);

export default function Breaker({ onQuit, children }: { onQuit: () => void; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game>({ w: 0, h: 0, px: 0, bx: 0, by: 0, vx: 0, vy: 0, stuck: true, score: 0, lives: 3, time: ROUND, left: 0, bricks: [], bits: [] });
  const dir = useRef({ l: false, r: false });
  const calm = useRef(false);
  const [phase, setPhase] = useState<Phase>("playing");
  const phaseRef = useRef<Phase>("playing");
  const [hud, setHud] = useState({ score: 0, lives: 3, time: ROUND, stuck: true, left: 0 });
  const { brk } = useArcade();

  const go = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  const paint = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const g = game.current;
    const k = c.width / Math.max(1, g.w);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, g.w, g.h);
    const pw = padW(g.w);
    ctx.fillStyle = INK;
    ctx.fillRect(Math.round(g.px - pw / 2), g.h - PAD_GAP, Math.round(pw), PAD_H);
    for (const b of g.bits) {
      ctx.fillStyle = b.hot ? HOT : INK;
      ctx.fillRect(Math.round(b.x), Math.round(b.y), 3, 3);
    }
    ctx.fillStyle = HOT;
    ctx.fillRect(Math.round(g.bx - R), Math.round(g.by - R), R * 2, R * 2);
  }, []);

  const sync = useCallback(() => {
    const g = game.current;
    const t = Math.ceil(g.time);
    setHud((h) =>
      h.score === g.score && h.lives === g.lives && h.time === t && h.stuck === g.stuck && h.left === g.left
        ? h
        : { score: g.score, lives: g.lives, time: t, stuck: g.stuck, left: g.left }
    );
  }, []);

  // size the canvas to the field and read the bricks' boxes from the DOM
  const fit = useCallback(() => {
    const f = field.current;
    const c = canvas.current;
    if (!f || !c) return;
    const g = game.current;
    const w = f.clientWidth;
    const h = f.clientHeight;
    if (g.w && g.h) {
      g.px *= w / g.w;
      g.bx *= w / g.w;
      g.by *= h / g.h;
    } else {
      g.px = w / 2;
    }
    g.w = w;
    g.h = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const o = f.getBoundingClientRect();
    const ox = o.left + f.clientLeft;
    const oy = o.top + f.clientTop;
    if (!g.bricks.length) {
      g.bricks = [...f.querySelectorAll<HTMLElement>(".wall li:not(.wall-break)")].map((el) => {
        const boss = el.classList.contains("brick-boss");
        return { el, x: 0, y: 0, w: 0, h: 0, hp: boss ? 2 : 1, boss };
      });
      g.left = g.bricks.length;
    }
    for (const b of g.bricks) {
      const r = b.el.getBoundingClientRect();
      b.x = r.left - ox;
      b.y = r.top - oy;
      b.w = r.width;
      b.h = r.height;
    }
    if (g.stuck) {
      g.bx = g.px;
      g.by = g.h - PAD_GAP - R;
    }
    paint();
  }, [paint]);

  const end = useCallback(
    (p: Phase) => {
      const g = game.current;
      store.setBrk(g.score);
      if (p === "won") {
        if (store.unlock("breaker")) sfx("unlock");
        else sfx("on");
      } else sfx("over");
      go(p);
    },
    [go]
  );

  const tick = useCallback(
    (dt: number) => {
      const g = game.current;
      const half = padW(g.w) / 2;
      const d = (dir.current.r ? 1 : 0) - (dir.current.l ? 1 : 0);
      g.px = clamp(g.px + d * g.w * 1.25 * dt, half, g.w - half);
      const top = g.h - PAD_GAP;
      for (const b of g.bits) {
        b.life -= dt;
        b.vy += 700 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      if (g.bits.length) g.bits = g.bits.filter((b) => b.life > 0);

      if (g.stuck) {
        g.bx = g.px;
        g.by = top - R;
        return;
      }
      g.time -= dt;
      const speed = speedOf(g);
      const n = Math.max(1, Math.ceil((speed * dt) / 3));
      const s = dt / n;
      for (let i = 0; i < n; i++) {
        const ox = g.bx;
        const oy = g.by;
        g.bx += g.vx * s;
        g.by += g.vy * s;
        if (g.bx < R) {
          g.bx = R;
          g.vx = Math.abs(g.vx);
        } else if (g.bx > g.w - R) {
          g.bx = g.w - R;
          g.vx = -Math.abs(g.vx);
        }
        if (g.by < R) {
          g.by = R;
          g.vy = Math.abs(g.vy);
        }
        // paddle: where the ball lands on it sets the angle (up to ~60 degrees)
        if (g.vy > 0 && g.by + R >= top && oy + R <= top + PAD_H && Math.abs(g.bx - g.px) <= half + R) {
          let a = clamp((g.bx - g.px) / half, -1, 1) * 1.05;
          if (Math.abs(a) < 0.12) a = (a < 0 || (a === 0 && g.vx < 0) ? -1 : 1) * 0.12;
          g.vx = speed * Math.sin(a);
          g.vy = -speed * Math.cos(a);
          g.by = top - R;
          sfx("move");
          continue;
        }
        if (g.by - R > g.h) {
          g.lives--;
          g.stuck = true;
          sfx("hit");
          const f = field.current;
          if (f && !calm.current) {
            f.dataset.shake = "";
            setTimeout(() => delete f.dataset.shake, 260);
          }
          if (g.lives <= 0) end("lost");
          return;
        }
        for (const b of g.bricks) {
          if (!b.hp || g.bx + R <= b.x || g.bx - R >= b.x + b.w || g.by + R <= b.y || g.by - R >= b.y + b.h) continue;
          const side = ox + R <= b.x || ox - R >= b.x + b.w;
          const above = oy + R <= b.y || oy - R >= b.y + b.h;
          if (side && !above) g.vx = -g.vx;
          else g.vy = -g.vy;
          g.bx = ox;
          g.by = oy;
          b.hp--;
          g.score += 10;
          if (b.hp) {
            b.el.dataset.hp = "1";
            sfx("move");
          } else {
            b.el.dataset.out = "";
            g.left--;
            if (b.boss) g.score += 20;
            sfx("coin");
            if (!calm.current) {
              for (let j = 0; j < 7; j++) {
                g.bits.push({
                  x: b.x + Math.random() * b.w,
                  y: b.y + Math.random() * b.h,
                  vx: (Math.random() - 0.5) * 220,
                  vy: -40 - Math.random() * 160,
                  life: 0.35 + Math.random() * 0.3,
                  hot: b.boss,
                });
              }
            }
          }
          break;
        }
        if (g.left === 0) {
          g.score += Math.ceil(g.time) * 5 + g.lives * 50;
          end("won");
          return;
        }
      }
      if (g.time <= 0) {
        g.time = 0;
        end("time");
      }
    },
    [end]
  );

  const launch = useCallback(() => {
    const g = game.current;
    if (phaseRef.current !== "playing" || !g.stuck) return;
    const a = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.3);
    const v = speedOf(g);
    g.vx = v * Math.sin(a);
    g.vy = -v * Math.cos(a);
    g.stuck = false;
    sfx("move");
    sync();
  }, [sync]);

  const restart = useCallback(() => {
    root.current?.focus({ preventScroll: true });
    const g = game.current;
    for (const b of g.bricks) {
      b.hp = b.boss ? 2 : 1;
      delete b.el.dataset.out;
      delete b.el.dataset.hp;
    }
    Object.assign(g, { px: g.w / 2, stuck: true, score: 0, lives: 3, time: ROUND, left: g.bricks.length, bits: [] });
    dir.current = { l: false, r: false };
    fit();
    sync();
    go("playing");
  }, [fit, go, sync]);

  const resume = useCallback(() => {
    root.current?.focus({ preventScroll: true });
    go("playing");
  }, [go]);

  // the loop: one rAF chain, alive only while playing
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      tick(Math.min((now - last) / 1000, 0.05));
      last = now;
      paint();
      sync();
      if (phaseRef.current === "playing") raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, tick, paint, sync]);

  // input and the reasons to pause. Keys are heard only while focus is inside the game.
  useEffect(() => {
    const el = root.current!;
    const f = field.current!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    calm.current = mq.matches;
    const onMq = () => (calm.current = mq.matches);
    mq.addEventListener("change", onMq);
    fit();
    sync();
    el.focus({ preventScroll: true });

    const pause = () => {
      dir.current = { l: false, r: false };
      if (phaseRef.current === "playing") go("paused");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const p = phaseRef.current;
      const onButton = (e.target as HTMLElement).closest?.("button, a");
      let used = true;
      if (k === "escape") onQuit();
      else if (k === "arrowleft" || k === "a") dir.current.l = true;
      else if (k === "arrowright" || k === "d") dir.current.r = true;
      else if (k === "arrowup" || k === "arrowdown" || k === "w" || k === "s") used = k.length > 1;
      else if (k === "p" && p === "playing") pause();
      else if (k === "p" && p === "paused") resume();
      else if ((k === "enter" || k === " ") && !onButton) {
        if (p === "playing") launch();
        else if (p === "paused") resume();
        else restart();
      } else used = false;
      if (used) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") dir.current.l = false;
      else if (k === "arrowright" || k === "d") dir.current.r = false;
    };
    const onOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) pause();
    };
    const onVis = () => {
      if (document.hidden) pause();
    };
    const io = new IntersectionObserver(([entry]) => !entry.isIntersecting && pause(), { threshold: 0.35 });
    const ro = new ResizeObserver(fit);
    io.observe(el);
    ro.observe(f);
    el.addEventListener("keydown", onKey);
    el.addEventListener("keyup", onKeyUp);
    el.addEventListener("focusout", onOut);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("keyup", onKeyUp);
      el.removeEventListener("focusout", onOut);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [fit, go, launch, onQuit, restart, resume, sync]);

  const steer = (e: React.PointerEvent) => {
    if (phaseRef.current !== "playing") return;
    const g = game.current;
    const half = padW(g.w) / 2;
    const r = e.currentTarget.getBoundingClientRect();
    g.px = clamp(((e.clientX - r.left) / r.width) * g.w, half, g.w - half);
  };

  const best = Math.max(brk, phase === "playing" || phase === "paused" ? 0 : hud.score);
  const over = phase === "won" || phase === "lost" || phase === "time";
  const still = `${hud.left} ${hud.left === 1 ? "credit" : "credits"} still standing.`;

  return (
    <div ref={root} className="brk" data-on="" data-phase={phase} tabIndex={-1} role="group" aria-label="Credits Breaker mini-game" aria-describedby="brk-help">
      <p className="shipit-hud brk-hud">
        <span>
          Score <b className="tnum">{hud.score}</b>
        </span>
        <span aria-label={`${hud.lives} lives left`}>
          {[0, 1, 2].map((i) => (
            <i key={i} className="life" data-on={i < hud.lives || undefined} aria-hidden="true" />
          ))}
        </span>
        <span>
          Time <b className="tnum">{hud.time}</b>
        </span>
      </p>

      <div ref={field} className="brk-field">
        {children}
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={(e) => {
            steer(e);
            launch();
          }}
          onPointerMove={steer}
        />
        {phase === "playing" && hud.stuck && (
          <p className="brk-hint" aria-hidden="true">
            Space or tap to launch
          </p>
        )}
        {phase !== "playing" && (
          <div className="shipit-card brk-card" role="status">
            {phase === "paused" ? (
              <>
                <p className="shipit-title">Paused</p>
                <p>The credits will wait. They are contractually obliged to.</p>
                <p className="shipit-actions">
                  <button type="button" className="lcd-btn" onClick={resume}>
                    Resume
                  </button>
                </p>
              </>
            ) : (
              <>
                <p className="shipit-title">{phase === "won" ? "Thank you for playing" : phase === "time" ? "Time" : "Game over"}</p>
                <p>
                  {phase === "won"
                    ? "Every credit broken. Somebody has to retype those."
                    : phase === "time"
                      ? `The projectionist went home. ${still}`
                      : `The credits rolled on without you. ${still}`}
                </p>
                <p className="brk-score">
                  Score <b className="tnum">{hud.score}</b> · Best <b className="tnum">{best}</b>
                </p>
                <p className="shipit-actions">
                  <button type="button" className="lcd-btn" onClick={restart} autoFocus>
                    Play again
                  </button>
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <p className="shipit-foot brk-foot">
        <span id="brk-help" className="shipit-help">
          <kbd>←</kbd> <kbd>→</kbd> or drag to move, Space or tap to launch. Red bricks take two hits.
        </span>
        <span className="shipit-btns">
          {!over && (
            <button type="button" className="lcd-link" onClick={() => (phase === "paused" ? resume() : go("paused"))}>
              {phase === "paused" ? "Resume" : "Pause"} <span className="lcd-key">P</span>
            </button>
          )}
          <button type="button" className="lcd-link" onClick={onQuit}>
            Quit <span className="lcd-key">Esc</span>
          </button>
        </span>
      </p>
    </div>
  );
}
