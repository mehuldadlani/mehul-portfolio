"use client";

/* Ship It: a step-based LCD mini-game for the title screen, in the
   spirit of the old single-game handhelds. Catch releases, dodge bugs.
   Loaded only when the visitor presses Play. Everything moves in ticks
   on a 7x8 grid, so there is no continuous motion to reduce; the loop
   stops when the screen is off-view, the tab is hidden, or on pause. */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SHIP_GOAL, store } from "@/lib/arcade-store";
import { sfx } from "@/lib/sfx";
import { PLAYER } from "./sprite";

const COLS = 7;
const ROWS = 8;
const CW = 20;
const CH = 14;
const W = COLS * CW;
const H = ROWS * CH;
const INK = "#1b1645";
const HOT = "#c2214a";

const CRATE = ["kkkkkkkkk", "k...k...k", "k..kkk..k", "k.k.k.k.k", "k...k...k", "k...k...k", "kkkkkkkkk"];
const BUG = ["x.x...x.x", ".xxxxxxx.", "xx.xxx.xx", ".xxxxxxx.", "xxxxxxxxx", ".x.x.x.x.", "x..x.x..x"];

type Item = { c: number; r: number; bug: boolean };
type Phase = "playing" | "paused" | "over";
type Game = { col: number; items: Item[]; score: number; lives: number; flash: number; flashBug: boolean };

const fresh = (): Game => ({ col: 3, items: [], score: 0, lives: 3, flash: 0, flashBug: false });
const tickMs = (score: number) => Math.max(150, 430 - score * 9);

function blit(ctx: CanvasRenderingContext2D, map: readonly string[], x: number, y: number, mono?: string) {
  for (let j = 0; j < map.length; j++) {
    const row = map[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      // skin and the shirt badge stay unlit, like blank LCD segments
      if (ch === "." || ch === "s" || ch === "g") continue;
      ctx.fillStyle = mono ?? (ch === "x" || ch === "j" || ch === "m" ? HOT : INK);
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  }
}

function draw(ctx: CanvasRenderingContext2D, g: Game) {
  ctx.clearRect(0, 0, W, H);
  // LCD ghost segments: every cell an item can occupy
  ctx.fillStyle = "rgb(27 22 69 / 0.07)";
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) ctx.fillRect(c * CW + 9, r * CH + 6, 2, 2);
  for (const it of g.items) blit(ctx, it.bug ? BUG : CRATE, it.c * CW + 5, it.r * CH + 3);
  const px = g.col * CW + 5;
  if (g.flash > 0 && g.flashBug) blit(ctx, PLAYER, px, H - 14, HOT);
  else blit(ctx, PLAYER, px, H - 14);
  if (g.flash > 0 && !g.flashBug) {
    // a small "+1" above the player
    ctx.fillStyle = INK;
    ctx.fillRect(px + 11, H - 22, 5, 1);
    ctx.fillRect(px + 13, H - 24, 1, 5);
    ctx.fillRect(px + 18, H - 24, 1, 5);
  }
}

const useArcade = () => useSyncExternalStore(store.subscribe, store.get, store.server);

export default function ShipIt({ onQuit, shipped }: { onQuit: () => void; shipped: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game>(fresh());
  const visible = useRef(true);
  const [phase, setPhase] = useState<Phase>("playing");
  const phaseRef = useRef<Phase>("playing");
  const [hud, setHud] = useState({ score: 0, lives: 3 });
  const { hi } = useArcade();

  const go = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  const paint = useCallback(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) draw(ctx, game.current);
  }, []);

  const move = useCallback(
    (d: number) => {
      if (phaseRef.current !== "playing") return;
      const g = game.current;
      const next = Math.min(COLS - 1, Math.max(0, g.col + d));
      if (next === g.col) return;
      g.col = next;
      sfx("move");
      paint();
    },
    [paint]
  );

  const restart = useCallback(() => {
    game.current = fresh();
    setHud({ score: 0, lives: 3 });
    go("playing");
    root.current?.focus();
  }, [go]);

  const step = useCallback(() => {
    const g = game.current;
    if (g.flash > 0) g.flash--;
    const keep: Item[] = [];
    for (const it of g.items) {
      it.r++;
      if (it.r < ROWS - 1) {
        keep.push(it);
      } else if (it.c === g.col) {
        g.flash = 1;
        g.flashBug = it.bug;
        if (it.bug) {
          g.lives--;
          sfx("hit");
        } else {
          g.score++;
          sfx("coin");
          if (g.score === SHIP_GOAL && store.unlock("highscore")) sfx("unlock");
        }
      }
    }
    g.items = keep;
    if (Math.random() < 0.55 + Math.min(0.25, g.score * 0.008)) {
      g.items.push({ c: Math.floor(Math.random() * COLS), r: 0, bug: Math.random() < 0.34 + Math.min(0.24, g.score * 0.006) });
    }
    setHud({ score: g.score, lives: g.lives });
    if (g.lives <= 0) {
      store.setHi(g.score);
      sfx("over");
      go("over");
    }
    paint();
  }, [go, paint]);

  // the loop: one rAF chain, alive only while playing
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      acc += Math.min(now - last, 500);
      last = now;
      const ms = tickMs(game.current.score);
      if (acc >= ms) {
        acc = 0;
        step();
      }
      if (phaseRef.current === "playing") raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, step]);

  // input, visibility, device d-pad
  useEffect(() => {
    const el = root.current!;
    el.focus({ preventScroll: true });
    paint();

    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "escape") {
        e.preventDefault();
        onQuit();
        return;
      }
      if (!visible.current) return;
      const onButton = (e.target as HTMLElement).closest?.("button, a");
      if (k === "arrowleft" || k === "a") {
        e.preventDefault();
        move(-1);
      } else if (k === "arrowright" || k === "d") {
        e.preventDefault();
        move(1);
      } else if (k === "arrowup" || k === "arrowdown") {
        if (phaseRef.current === "playing") e.preventDefault();
      } else if (k === "p") {
        if (phaseRef.current === "playing") go("paused");
        else if (phaseRef.current === "paused") go("playing");
      } else if ((k === "enter" || k === " ") && !onButton) {
        e.preventDefault();
        if (phaseRef.current === "over") restart();
        else if (phaseRef.current === "paused") go("playing");
      }
    };
    const onPad = (e: Event) => {
      const dir = (e as CustomEvent<string>).detail;
      if (phaseRef.current === "over" || !visible.current) return;
      e.preventDefault();
      if (dir === "left") move(-1);
      else if (dir === "right") move(1);
    };
    const pause = () => {
      if (phaseRef.current === "playing") go("paused");
    };
    const onVis = () => {
      if (document.hidden) pause();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (!entry.isIntersecting) pause();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    window.addEventListener("keydown", onKey);
    window.addEventListener("md26:pad", onPad);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("md26:pad", onPad);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [go, move, onQuit, paint, restart]);

  const best = Math.max(hi, hud.score);

  return (
    <div ref={root} className="shipit" tabIndex={-1} role="group" aria-label="Ship It mini-game">
      <p className="shipit-hud">
        <span>
          Shipped <b className="tnum">{hud.score}</b>
        </span>
        <span aria-label={`${hud.lives} lives left`}>
          {[0, 1, 2].map((i) => (
            <i key={i} className="life" data-on={i < hud.lives || undefined} aria-hidden="true" />
          ))}
        </span>
        <span>
          Best <b className="tnum">{best}</b>
        </span>
      </p>

      <div className="shipit-field">
        <canvas
          ref={canvas}
          width={W}
          height={H}
          aria-hidden="true"
          onPointerDown={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            move(e.clientX - r.left < r.width / 2 ? -1 : 1);
          }}
        />
        {phase !== "playing" && (
          <div className="shipit-card" role="status">
            {phase === "paused" ? (
              <>
                <p className="shipit-title">Paused</p>
                <p>The release train waits for nobody, except right now.</p>
                <p className="shipit-actions">
                  <button type="button" className="lcd-btn" onClick={() => go("playing")}>
                    Resume
                  </button>
                </p>
              </>
            ) : (
              <>
                <p className="shipit-title">Game over</p>
                <ol className="board">
                  <li>
                    <span>1. Mehul</span>
                    <b className="tnum">{shipped}</b>
                    <small>releases, in production</small>
                  </li>
                  <li>
                    <span>2. You</span>
                    <b className="tnum">{best}</b>
                    <small>{best === 1 ? "release" : "releases"}, on an LCD</small>
                  </li>
                </ol>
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

      <p className="shipit-foot">
        <span className="shipit-help">
          Catch the crates, dodge the bugs. <kbd>←</kbd> <kbd>→</kbd>, the d-pad, or tap a side.
        </span>
        <span className="shipit-btns">
          {phase === "playing" && (
            <button type="button" className="lcd-link" onClick={() => go("paused")}>
              Pause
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
