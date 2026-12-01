"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { BugFace, Glyph } from "./icons";
import { isDesktop } from "./os-context";

export const BUGS = 10;
/* 9 x 9 on the desktop; 8 x 8 on phones so every square is a thumb wide */
export const boardSize = () => (isDesktop() ? 9 : 8);

export const fmt = (ms: number) => {
  const s = Math.min(5999, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const key = (n: number) => `mos-bugs-best-${n}`;
export function readBest(n: number): number | null {
  try {
    const v = Number(localStorage.getItem(key(n)));
    return v > 0 ? v : null;
  } catch {
    return null;
  }
}
export function saveBest(n: number, ms: number) {
  try {
    localStorage.setItem(key(n), String(Math.max(1, Math.round(ms))));
  } catch {
    /* private mode: the best time lasts as long as the tab */
  }
}

export function Help() {
  return (
    <p className="bugs-help" id="bugs-help">
      Click or tap a square to open it. Right-click, long-press or press F to mark it Won&rsquo;t fix.
      <span className="bugs-keys"> Arrow keys move, Space opens, Esc quits.</span>
    </p>
  );
}

/* The poster: a game in progress, drawn once on the server. "." is unopened. */
const ART = ["   1.....", "   1.....", "11 12....", "F1  1....", "11112....", ".........", ".........", ".........", "........."].join("");

type GameProps = { onQuit: () => void };

/* The static panel. The game itself is a separate chunk, fetched on Play. */
export function Bugsweeper() {
  const [Game, setGame] = useState<ComponentType<GameProps> | null>(null);
  const [on, setOn] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const play = useRef<HTMLButtonElement>(null);
  const back = useRef(false);

  useEffect(() => {
    if (on) return;
    setBest(readBest(boardSize()));
    if (back.current) {
      back.current = false;
      play.current?.focus({ preventScroll: true });
    }
  }, [on]);

  const start = () => {
    setOn(true);
    if (!Game)
      import("./bugsweeper-game")
        .then((m) => setGame(() => m.default))
        .catch(() => setOn(false));
  };

  if (on && Game)
    return (
      <Game
        onQuit={() => {
          back.current = true;
          setOn(false);
        }}
      />
    );

  return (
    <div className="bugs" data-phase="idle">
      <div className="bugs-board bugs-art" aria-hidden="true">
        {[...ART].map((c, i) => (
          <i key={i} className="bugs-cell" data-open={c === "." || c === "F" ? undefined : ""} data-flag={c === "F" ? "" : undefined} data-n={c > "0" && c <= "9" ? c : undefined}>
            {c === "F" ? <Glyph name="flag" size={16} /> : c.trim() && c !== "." ? c : null}
          </i>
        ))}
      </div>
      <div className="bugs-side">
        <div className="bugs-hud">
          <p className="bugs-stat">
            <span>Bugs</span>
            <b className="num">{BUGS}</b>
          </p>
          <span className="bugs-face" aria-hidden="true">
            <BugFace />
          </span>
          <p className="bugs-stat">
            <span>Time</span>
            <b className="num">0:00</b>
          </p>
        </div>
        <p className="bugs-status">
          <b>{BUGS} bugs are loose in this build.</b> Open every safe square before one reaches production.
        </p>
        <p className="bugs-actions">
          <button ref={play} type="button" className="btn btn-primary bugs-play" data-autofocus disabled={on} onClick={start}>
            {on ? "Loading…" : "Play"}
          </button>
          <span className="bugs-nojs">Bugsweeper needs JavaScript. The bugs managed without it.</span>
          {best !== null && <span className="bugs-best">Best {fmt(best)}</span>}
        </p>
        <Help />
      </div>
    </div>
  );
}
