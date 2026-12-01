"use client";

import { useEffect, useRef, useState } from "react";
import { Print, Stencil, vars, type GameProps } from "./paste-up";

/* Paste-up. One poster slides across the wall; paste it on the stack and
   whatever overhangs is trimmed off. Everything horizontal is in hundredths
   of the wall's width, so a resize mid-round changes nothing. */
const W0 = 44; // width of a fresh poster
const TOL = 1.6; // this close counts as registered
const GROW = 4; // what a registered paste wins back
const HOLD = 4; // rows of stack kept in view under the moving poster
const speed = (n: number) => Math.min(52 + 3.2 * n, 150); // hundredths of the wall per second

type Slab = { id: number; x: number; w: number; o: number; r: number; d?: number };
type Phase = "playing" | "paused" | "over";
type Model = {
  slabs: Slab[];
  scraps: Slab[];
  id: number;
  x: number;
  x0: number;
  w: number;
  dir: number;
  phase: Phase;
  ok: number; // id of the last registered paste, 0 for none
  at: number; // when the round ended
};

function fresh(): Model {
  return {
    slabs: [{ id: 0, x: (100 - W0) / 2, w: W0, o: 0, r: 0 }],
    scraps: [],
    id: 1,
    x: 0,
    x0: 0,
    w: W0,
    dir: 1,
    phase: "playing",
    ok: 0,
    at: 0,
  };
}

export function PasteUpGame({ bills, onScore, onOver, onQuit }: GameProps) {
  const model = useRef<Model>(null);
  if (!model.current) model.current = fresh();
  const [v, setV] = useState<Model>(() => ({ ...model.current! }));
  const wall = useRef<HTMLButtonElement>(null);
  const mover = useRef<HTMLSpanElement>(null);
  const show = () => setV({ ...model.current! });

  const act = () => {
    const m = model.current!;
    wall.current?.focus({ preventScroll: true });
    if (m.phase === "paused") {
      m.phase = "playing";
      return show();
    }
    if (m.phase === "over") {
      if (performance.now() - m.at < 450) return; // the tap that missed is not a restart
      model.current = fresh();
      onScore(0);
      return show();
    }
    const top = m.slabs[m.slabs.length - 1];
    const r = m.slabs.length;
    const me = { id: m.id, r };
    const off = m.x - top.x;
    if (Math.abs(off) <= TOL) {
      // registered: sits square on the last one and wins back some width
      const w = Math.min(m.w + GROW, W0);
      const x = Math.max(0, Math.min(100 - w, top.x - (w - m.w) / 2));
      m.slabs.push({ ...me, x, w, o: 0 });
      m.w = w;
      m.ok = m.id;
      m.scraps = [];
    } else {
      const x = Math.max(m.x, top.x);
      const w = Math.min(m.x + m.w, top.x + top.w) - x;
      if (w <= 0) {
        m.scraps = [{ ...me, x: m.x, w: m.w, o: 0, d: m.dir }];
        m.phase = "over";
        m.at = performance.now();
        onOver(r - 1);
        return show();
      }
      m.slabs.push({ ...me, x, w, o: m.x - x });
      // the offcut: left of the stack or right of it
      m.scraps = [
        off < 0
          ? { ...me, x: m.x, w: m.w - w, o: 0, d: -1 }
          : { ...me, x: x + w, w: m.w - w, o: m.x - x - w, d: 1 },
      ];
      m.w = w;
    }
    m.id += 1;
    m.dir = m.id % 2 ? 1 : -1;
    m.x = m.x0 = m.dir > 0 ? 0 : 100 - m.w;
    onScore(r);
    show();
  };

  // the loop only runs while a poster is moving
  useEffect(() => {
    if (v.phase !== "playing") return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const m = model.current!;
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const max = 100 - m.w;
      m.x += m.dir * speed(m.slabs.length - 1) * dt;
      if (m.x >= max) {
        m.x = max;
        m.dir = -1;
      } else if (m.x <= 0) {
        m.x = 0;
        m.dir = 1;
      }
      if (mover.current) mover.current.style.translate = `${m.x.toFixed(2)}cqw 0`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v.phase]);

  // take focus on mount; pause when the wall is off-screen, hidden or unfocused
  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest" });
    const pause = () => {
      const m = model.current!;
      if (m.phase !== "playing") return;
      m.phase = "paused";
      setV({ ...m });
    };
    const hidden = () => document.hidden && pause();
    const io = new IntersectionObserver(([e]) => e.intersectionRatio < 0.4 && pause(), { threshold: [0, 0.4] });
    io.observe(el);
    document.addEventListener("visibilitychange", hidden);
    el.addEventListener("blur", pause);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      el.removeEventListener("blur", pause);
    };
  }, []);

  const n = v.slabs.length;
  const bill = (id: number) => bills[id % bills.length];
  const label =
    v.phase === "over"
      ? "Paste-up, game over. Press Space to paste again, Escape to quit."
      : v.phase === "paused"
        ? "Paste-up, paused. Press Space to carry on, Escape to quit."
        : "Paste-up. Press Space to paste the poster, Escape to quit.";

  return (
    <button
      ref={wall}
      type="button"
      className="pu-wall"
      data-phase={v.phase}
      aria-label={label}
      aria-describedby="pu-how"
      onPointerDown={(e) => {
        if (e.button === 0) act();
      }}
      onClick={(e) => {
        if (e.detail === 0) act(); // assistive tech; pointer and keys are handled above and below
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") return onQuit();
        if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          e.preventDefault();
          if (!e.repeat) act();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " ") e.preventDefault();
      }}
    >
      <Stencil />
      <span className="pu-hud">
        <span className="d d-c pu-n">{n - 1}</span>
        {v.ok ? (
          <span key={v.ok} className="pu-ok">
            <Mark /> Registration perfect
          </span>
        ) : null}
      </span>
      <span className="pu-stack" aria-hidden="true" style={vars({ "--cam": Math.max(0, n - HOLD - 1) })}>
        {v.slabs.slice(-9).map((s) => (
          <span key={s.id} className="pu-slab" data-tone={s.id % 2} style={vars({ "--x": s.x, "--w": s.w, "--o": s.o, "--r": s.r })}>
            <Print bill={bill(s.id)} />
          </span>
        ))}
        {v.scraps.map((s) => (
          <span key={`s${s.id}`} className="pu-slab pu-scrap" data-tone={s.id % 2} style={vars({ "--x": s.x, "--w": s.w, "--o": s.o, "--r": s.r, "--d": s.d ?? 1 })}>
            <Print bill={bill(s.id)} />
          </span>
        ))}
        {v.phase === "over" ? null : (
          <span
            key={v.id}
            ref={mover}
            className="pu-slab pu-mover"
            data-tone={v.id % 2}
            style={{ ...vars({ "--w": v.w, "--r": n }), translate: `${v.x0}cqw 0` }}
          >
            <Print bill={bill(v.id)} />
          </span>
        )}
      </span>
      {v.phase === "playing" ? null : (
        <span className="pu-notice">
          <i className="tape" />
          <b className="d d-c">{v.phase === "over" ? "Bill posters will be prosecuted." : "Paused."}</b>
          <span>{v.phase === "over" ? "Tap or press Space to paste again." : "Tap or press Space to carry on."}</span>
        </span>
      )}
    </button>
  );
}

/* a printer's registration mark */
function Mark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
