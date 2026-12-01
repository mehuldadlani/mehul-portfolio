"use client";

import { useEffect, useRef, useState } from "react";
import { BUGS, Help, boardSize, fmt, readBest, saveBest } from "./bugsweeper";
import { BugFace, Glyph } from "./icons";
import { sfx } from "./os-context";

type Cell = { bug: boolean; n: number; open: boolean; flag: boolean };
type Phase = "ready" | "playing" | "won" | "lost";

const around = (i: number, n: number) => {
  const r = Math.floor(i / n);
  const c = i % n;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr;
      const cc = c + dc;
      if ((dr || dc) && rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
    }
  return out;
};

const blank = (n: number): Cell[] => Array.from({ length: n * n }, () => ({ bug: false, n: 0, open: false, flag: false }));

/* Bugs go in after the first click, never on that square or next to it. */
function plant(cells: Cell[], n: number, safe: number) {
  const keep = new Set([safe, ...around(safe, n)]);
  const pool = cells.map((_, i) => i).filter((i) => !keep.has(i));
  for (let k = 0; k < BUGS; k++) {
    const j = k + Math.floor(Math.random() * (pool.length - k));
    [pool[k], pool[j]] = [pool[j], pool[k]];
    cells[pool[k]].bug = true;
  }
  cells.forEach((c, i) => {
    c.n = around(i, n).filter((j) => cells[j].bug).length;
  });
}

const at = (e: { target: EventTarget }) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
  return el ? Number(el.dataset.i) : -1;
};

export default function Game({ onQuit }: { onQuit: () => void }) {
  const [n] = useState(boardSize);
  const [cells, setCells] = useState(() => blank(n));
  const [phase, setPhase] = useState<Phase>("ready");
  const [hit, setHit] = useState(-1);
  const [cur, setCur] = useState((n >> 1) * n + (n >> 1));
  const [secs, setSecs] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [result, setResult] = useState<{ ms: number; fresh: boolean } | null>(null);
  const [flagMode, setFlagMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef({ ms: 0, last: 0, on: false });
  const press = useRef({ timer: 0, x: 0, y: 0, touch: false, held: false });
  const over = phase === "won" || phase === "lost";

  const elapsed = () => clock.current.ms + (clock.current.on ? performance.now() - clock.current.last : 0);
  const focusCell = (i: number) => root.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.focus({ preventScroll: true });

  /* arrive: saved best, keyboard focus on the middle square */
  useEffect(() => {
    setBest(readBest(n));
    const el = root.current!;
    el.querySelector<HTMLElement>("[tabindex='0']")?.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest" });
    const p = press.current;
    return () => clearTimeout(p.timer);
  }, [n]);

  /* the clock stops while the board is off screen (scrolled away, window
     closed or minimised) or the tab is hidden */
  useEffect(() => {
    let seen = true;
    const sync = () => setPaused(!seen || document.hidden);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(root.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const c = clock.current;
    c.last = performance.now();
    c.on = true;
    const t = setInterval(() => setSecs(Math.floor((c.ms + performance.now() - c.last) / 1000)), 250);
    return () => {
      clearInterval(t);
      c.ms += performance.now() - c.last;
      c.on = false;
    };
  }, [phase, paused]);

  const reset = () => {
    clock.current = { ms: 0, last: 0, on: false };
    setCells(blank(n));
    setPhase("ready");
    setHit(-1);
    setSecs(0);
    setResult(null);
    focusCell(cur);
  };

  const flag = (i: number) => {
    if (over) return;
    setCells((cs) => (cs[i].open ? cs : cs.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c))));
  };

  const reveal = (i: number) => {
    if (over || cells[i].flag) return;
    const next = cells.map((c) => ({ ...c }));
    if (phase === "ready") plant(next, n, i);
    let queue = [i];
    if (next[i].open) {
      // an open number with all its bugs marked opens the rest around it
      const near = around(i, n);
      if (!next[i].n || near.filter((j) => next[j].flag).length !== next[i].n) return;
      queue = near;
    }
    let boom = -1;
    while (queue.length) {
      const j = queue.pop()!;
      const c = next[j];
      if (c.open || c.flag) continue;
      c.open = true;
      if (c.bug) boom = j;
      else if (!c.n) queue.push(...around(j, n));
    }
    setCells(next);
    const won = boom < 0 && next.every((c) => c.open || c.bug);
    if (boom < 0 && !won) {
      setPhase("playing");
      return;
    }
    const ms = elapsed();
    const fresh = won && (best === null || ms < best);
    if (fresh) {
      saveBest(n, ms);
      setBest(Math.max(1, Math.round(ms)));
    }
    setSecs(Math.floor(ms / 1000));
    setResult({ ms, fresh });
    setHit(boom);
    setPhase(won ? "won" : "lost");
    sfx(won ? "note" : "panic");
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    const i = at(e);
    if (i < 0 || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const r = Math.floor(i / n);
    const c = i % n;
    let to = i;
    if (k === "ArrowUp" || k === "w") to = r > 0 ? i - n : i;
    else if (k === "ArrowDown" || k === "s") to = r < n - 1 ? i + n : i;
    else if (k === "ArrowLeft" || k === "a") to = c > 0 ? i - 1 : i;
    else if (k === "ArrowRight" || k === "d") to = c < n - 1 ? i + 1 : i;
    else if (k === "Home") to = r * n;
    else if (k === "End") to = r * n + n - 1;
    else if (k === "f") flag(i);
    else return;
    // Space and Enter are the button's own click
    e.preventDefault();
    if (to !== i) focusCell(to);
  };

  const endPress = () => clearTimeout(press.current.timer);

  const flags = cells.filter((c) => c.flag).length;
  const left = cells.filter((c) => !c.open && !c.bug).length;
  const time = fmt(result ? result.ms : secs * 1000);

  return (
    <div
      ref={root}
      className="bugs"
      data-phase={phase}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        // Esc leaves the game; the next Esc is the window's
        e.preventDefault();
        e.stopPropagation();
        onQuit();
      }}
    >
      <div
        className="bugs-board"
        role="grid"
        aria-label={`Bugsweeper board, ${n} by ${n}, ${BUGS} bugs`}
        aria-describedby="bugs-help"
        style={{ "--n": n } as React.CSSProperties}
        onKeyDown={onGridKey}
        onFocus={(e) => {
          const i = at(e);
          if (i >= 0) setCur(i);
        }}
        onClick={(e) => {
          const i = at(e);
          if (i < 0) return;
          if (press.current.held) {
            press.current.held = false;
            return;
          }
          setCur(i);
          // keyboard clicks (detail 0) always open; F is the keyboard's flag
          if (flagMode && e.detail !== 0 && !cells[i].open) flag(i);
          else reveal(i);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          const i = at(e);
          if (i >= 0 && !press.current.touch) flag(i);
        }}
        onPointerDown={(e) => {
          const p = press.current;
          clearTimeout(p.timer);
          p.touch = e.pointerType === "touch";
          p.held = false;
          const i = at(e);
          if (!p.touch || i < 0) return;
          p.x = e.clientX;
          p.y = e.clientY;
          p.timer = window.setTimeout(() => {
            p.held = true;
            flag(i);
          }, 420);
        }}
        onPointerMove={(e) => {
          const p = press.current;
          if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) endPress();
        }}
        onPointerUp={endPress}
        onPointerCancel={endPress}
      >
        {Array.from({ length: n }, (_, r) => (
          <div key={r} role="row" className="bugs-row">
            {Array.from({ length: n }, (_, c) => {
              const i = r * n + c;
              const cell = cells[i];
              const flagged = !cell.open && (cell.flag || (phase === "won" && cell.bug));
              const bug = cell.bug && (cell.open || (phase === "lost" && !cell.flag));
              const wrong = phase === "lost" && cell.flag && !cell.bug;
              const state = bug
                ? "bug"
                : flagged
                  ? wrong
                    ? "marked won't fix, no bug here"
                    : "marked won't fix"
                  : !cell.open
                    ? "unopened"
                    : cell.n
                      ? `${cell.n} ${cell.n === 1 ? "bug" : "bugs"} nearby`
                      : "clear";
              return (
                <div key={c} role="gridcell">
                  <button
                    type="button"
                    className="bugs-cell"
                    data-i={i}
                    tabIndex={i === cur ? 0 : -1}
                    data-open={cell.open ? "" : undefined}
                    data-n={cell.open && !cell.bug && cell.n ? cell.n : undefined}
                    data-flag={flagged && !wrong ? "" : undefined}
                    data-hit={i === hit ? "" : undefined}
                    data-wrong={wrong ? "" : undefined}
                    aria-label={`${state}, row ${r + 1} column ${c + 1}`}
                  >
                    {bug ? <Glyph name="bug" size={18} /> : flagged ? <Glyph name="flag" size={16} /> : cell.open && cell.n ? cell.n : null}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="bugs-side">
        <div className="bugs-hud">
          <p className="bugs-stat">
            <span>Bugs</span>
            <b className="num">{phase === "won" ? 0 : BUGS - flags}</b>
          </p>
          <button type="button" className="bugs-face" aria-label="New game" title="New game" onClick={reset}>
            <BugFace mood={phase === "won" ? "won" : phase === "lost" ? "lost" : "ready"} />
          </button>
          <p className="bugs-stat">
            <span>Time</span>
            <b className="num">{time}</b>
          </p>
        </div>
        <p className="bugs-status" role="status">
          {phase === "ready" && (
            <>
              <b>Board ready.</b> The first square is always safe.
            </>
          )}
          {phase === "playing" && <b>Triage in progress.</b>}
          {phase === "won" && (
            <>
              <b>All bugs triaged. Ship it.</b> Cleared in {time}. {result?.fresh ? "New best." : best !== null ? `Best ${fmt(best)}.` : ""}
            </>
          )}
          {phase === "lost" && (
            <>
              <b>Bug reached production.</b> It took {time}. Rolling back.
            </>
          )}
        </p>
        <p className="bugs-actions">
          {over ? (
            <button type="button" className="btn btn-primary" onClick={reset}>
              Play again
            </button>
          ) : (
            <button type="button" className="btn bugs-flag" aria-pressed={flagMode} onClick={() => setFlagMode((f) => !f)}>
              <Glyph name="flag" />
              Flag mode
            </button>
          )}
          <button type="button" className="btn btn-quiet" onClick={onQuit}>
            Quit
          </button>
          <span className="bugs-best">
            {phase === "playing" ? `${left} safe ${left === 1 ? "square" : "squares"} left` : best !== null ? `Best ${fmt(best)}` : ""}
          </span>
        </p>
        <Help />
      </div>
    </div>
  );
}
