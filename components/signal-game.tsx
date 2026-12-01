"use client";

import { useEffect, useRef, useState } from "react";
import type { Game, Hud } from "@/lib/lock-game";

const REST = "LOCK THE SIGNAL · 60 S · PRESS START";
const IDLE: Hud = { phase: "idle", time: 60, locks: 0, best: 0, bars: 0, line: REST };

/* One period of a dot-matrix sine, as zero-length round-capped strokes on the
   6 px grid of the .lcd background. Tiled with an SVG pattern, so the resting
   screen is server HTML and costs a few hundred bytes. */
function period(cols: number, reach: number, shift: number) {
  const row = (c: number) => Math.round(-reach * Math.sin((2 * Math.PI * (c + shift)) / cols));
  let d = "";
  for (let c = 0; c < cols; c++) {
    const from = row(c - 1);
    const to = row(c);
    const step = to > from ? 1 : -1;
    for (let r = from === to ? to : from + step; ; r += step) {
      d += `M${c * 6 + 3} ${r * 6 + 63}h0`;
      if (r === to) break;
    }
  }
  return d;
}
const TARGET = period(34, 9, 0);
const MINE = period(22, 5, 6);

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/* The footer game. At rest this is a static panel; the game itself
   (lib/lock-game.ts) is fetched on the first press of Start. */
export function SignalGame() {
  const surface = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const game = useRef<Game | null>(null);
  const loading = useRef(false);
  const [hud, setHud] = useState(IDLE);
  const [ready, setReady] = useState(false);
  const { phase } = hud;

  useEffect(() => {
    let best = 0;
    try {
      best = Number(window.localStorage.getItem("signal:lock-best")) || 0;
    } catch {
      /* storage blocked: no best to show */
    }
    setHud((h) => ({ ...h, best }));
    setReady(true);
    return () => game.current?.destroy();
  }, []);

  const start = async () => {
    if (loading.current) return;
    if (!game.current) {
      loading.current = true;
      try {
        const { mount } = await import("@/lib/lock-game");
        game.current = mount(surface.current!, canvas.current!, (next) => {
          setHud(next.phase === "idle" ? { ...next, time: 60, line: REST } : next);
          // Esc hands the keyboard back to the page
          if (next.phase === "idle") button.current?.focus({ preventScroll: true });
        });
      } catch {
        setHud((h) => ({ ...h, line: "NO CARRIER. PRESS START AGAIN" }));
        return;
      } finally {
        loading.current = false;
      }
    }
    game.current.start();
  };

  const live = phase === "playing" || phase === "paused";

  return (
    <section
      aria-labelledby="game-h"
      data-qa="game"
      data-phase={phase}
      className="game faceplate theme-device mt-10 grid gap-2 p-2 md:mt-14 lg:grid-cols-[minmax(0,1fr)_19rem]"
    >
      <div
        ref={surface}
        data-qa="game-screen"
        className="scope lcd"
        role="application"
        aria-label="Lock the signal, game screen"
        aria-describedby="game-how"
        tabIndex={phase === "idle" ? -1 : 0}
        onClick={phase === "idle" && ready ? start : undefined}
      >
        <svg className="scope-rest" aria-hidden>
          <defs>
            <pattern id="scope-a" width="204" height="126" patternUnits="userSpaceOnUse">
              <path d={TARGET} />
            </pattern>
            <pattern id="scope-b" width="132" height="126" patternUnits="userSpaceOnUse">
              <path d={MINE} />
            </pattern>
          </defs>
          <rect width="100%" height="126" fill="url(#scope-a)" opacity="0.45" />
          <rect width="100%" height="126" fill="url(#scope-b)" />
        </svg>
        <canvas ref={canvas} aria-hidden />
        <p className="scope-tag" aria-hidden>
          {phase === "paused"
            ? "Paused"
            : phase === "over"
              ? "Signal lost"
              : phase === "idle"
                ? "CH 1 · No lock"
                : hud.bars === 5
                  ? "CH 1 · Locking"
                  : "CH 1 · Tuning"}
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-3 px-2 pb-2 pt-1 sm:px-3 lg:pt-2">
        <div>
          <h3 id="game-h" className="text-lg font-bold leading-tight">
            Lock the signal
          </h3>
          <p id="game-how" className="mt-1 text-[0.875rem] leading-snug text-muted">
            Match the bright wave to the dim one and hold it there. Arrow keys, or drag on the
            screen: sideways is frequency, up and down is amplitude. Space pauses, Esc quits.
          </p>
        </div>

        <dl className="lcd grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-x-3 px-3 py-2">
          {[
            ["Time", clock(hud.time)],
            ["Locks", hud.locks],
            ["Best", hud.best || "--"],
          ].map(([k, val]) => (
            <div key={k}>
              <dt className="text-[0.8125rem] leading-tight">{k}</dt>
              <dd data-qa={`game-${String(k).toLowerCase()}`} className="text-2xl leading-none">
                {val}
              </dd>
            </div>
          ))}
          <div className="flex h-8 items-end gap-[3px]" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className="w-1.5 rounded-[1px]"
                style={{
                  height: 4 + n * 5,
                  background: n <= hud.bars ? "var(--signal)" : "rgb(212 255 58 / 0.16)",
                }}
              />
            ))}
          </div>
        </dl>

        <p
          data-qa="game-line"
          role="status"
          className="lcd flex min-h-11 items-center px-3 py-2 text-[0.9375rem] leading-tight"
        >
          {hud.line}
        </p>
        <noscript>
          <p className="text-[0.875rem] text-muted">The game needs JavaScript. The rest of the page does not.</p>
        </noscript>

        <button
          ref={button}
          type="button"
          hidden={!ready}
          data-qa="game-btn"
          onClick={live ? () => game.current?.quit() : start}
          className={`btn mt-auto w-full ${live ? "btn-ghost" : "btn-signal"}`}
        >
          {live ? "Quit" : phase === "over" ? "Again" : "Start"}
        </button>
      </div>
    </section>
  );
}
