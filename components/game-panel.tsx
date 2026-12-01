"use client";

import { useEffect, useRef, useState } from "react";
import type { Game, Hud, Result } from "./threshold-game";

const KEY = "dither.threshold.best";

function readBest() {
  try {
    const n = Number(localStorage.getItem(KEY));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function verdict(r: Result, best: boolean) {
  const bytes = Math.floor(r.bits / 8);
  const size =
    r.bits === 0
      ? "Zero bits delivered. A perfectly compressed run."
      : `${r.bits} ${r.bits === 1 ? "bit" : "bits"} delivered${
          bytes ? `, which is ${bytes} ${bytes === 1 ? "byte" : "bytes"}${r.bits % 8 ? " and change" : " exactly"}` : ""
        }.`;
  const how = r.clipped ? "Clipped to white." : "Plate complete.";
  const tail = r.clipped ? "" : r.bits < r.of ? " The rest are banding somewhere." : " No banding. Suspicious.";
  return `${best ? "New best. " : ""}${how} ${size}${tail}`;
}

export function GamePanel() {
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [hud, setHud] = useState<Hud>({ bits: 0, left: 60, exposure: 0, paused: false });
  const [best, setBest] = useState(0);
  const [line, setLine] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  const startBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setBest(readBest());
    return () => game.current?.stop();
  }, []);

  async function play() {
    const { startGame } = await import("./threshold-game");
    const cv = canvas.current;
    if (!cv) return;
    game.current?.stop();
    setLine("");
    setHud({ bits: 0, left: 60, exposure: 0, paused: false });
    setPhase("playing");
    box.current?.focus({ preventScroll: true });
    game.current = startGame(cv, setHud, (r) => {
      const prev = readBest();
      const isBest = r.bits > prev;
      if (isBest) {
        try {
          localStorage.setItem(KEY, String(r.bits));
        } catch {}
        setBest(r.bits);
      }
      setLine(verdict(r, isBest));
      setPhase("over");
      requestAnimationFrame(() => startBtn.current?.focus({ preventScroll: true }));
    });
  }

  function quit() {
    game.current?.stop();
    game.current = null;
    setPhase("idle");
    setLine("");
    requestAnimationFrame(() => startBtn.current?.focus({ preventScroll: true }));
  }

  const playing = phase === "playing";
  return (
    <section id="threshold" aria-labelledby="threshold-title" className="no-print">
      <div
        ref={box}
        className="game"
        data-playing={playing}
        data-phase={phase}
        tabIndex={playing ? 0 : -1}
        role={playing ? "application" : undefined}
        aria-label={playing ? "Threshold, game in progress. Arrow keys or W A S D steer, Escape quits." : undefined}
        onKeyDown={(e) => {
          if (!playing) return;
          if (e.key === "Escape") {
            e.preventDefault();
            return quit();
          }
          if (e.target === box.current && (game.current?.key(e.code, true) || e.code === "Space")) e.preventDefault();
        }}
        onKeyUp={(e) => playing && game.current?.key(e.code, false)}
        onFocus={() => playing && game.current?.setFocus(true)}
        onBlur={(e) => {
          if (playing && !e.currentTarget.contains(e.relatedTarget as Node)) game.current?.setFocus(false);
        }}
        onPointerDown={() => playing && box.current?.focus({ preventScroll: true })}
      >
        <div className="poster" aria-hidden>
          <i />
          <i />
          <i />
        </div>
        <canvas ref={canvas} aria-hidden style={{ visibility: phase === "idle" ? "hidden" : "visible" }} />

        {playing && (
          <div className="game-hud">
            <span>
              BITS {String(hud.bits).padStart(2, "0")}
              <span className="ml-3">
                0:{String(hud.left).padStart(2, "0")}
              </span>
            </span>
            <span className="flex items-center gap-2" aria-hidden>
              {hud.paused ? "PAUSED" : "EXPOSURE"}
              <span className="block h-2.5 w-12 border border-[var(--c0)] sm:w-32">
                <span className="block h-full bg-[var(--c0)]" style={{ width: `${Math.round(hud.exposure * 100)}%` }} />
              </span>
            </span>
            <button type="button" onClick={quit}>
              Quit<span className="hidden sm:inline"> (Esc)</span>
            </button>
          </div>
        )}

        {!playing && (
          <div className="game-card">
            <h2 id="threshold-title" className="display text-[1.9rem]">
              Threshold
            </h2>
            {phase === "over" ? (
              <p className="mt-2 font-semibold">{line}</p>
            ) : (
              <p className="mt-2">
                Steer the light along the dark band and collect bits. Linger in the highlights and the frame clips to
                white. Sixty seconds.
              </p>
            )}
            <p className="meta mt-2">Arrow keys or WASD. On a phone, drag. Esc quits.</p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <button ref={startBtn} type="button" data-game-start className="js-only btn !border-[var(--c0)] !bg-[var(--c0)] !text-[var(--paper)]" onClick={play}>
                {phase === "over" ? "Play again" : "Play"}
              </button>
              <p className="meta tabular-nums" data-game-best>
                Best: {best ? `${best} ${best === 1 ? "bit" : "bits"}` : "none yet"}
              </p>
            </div>
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite" role="status">
        {line}
      </p>
    </section>
  );
}
