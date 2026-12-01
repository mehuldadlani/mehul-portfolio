"use client";

import { useEffect, useRef, useState } from "react";

/* The kerning test. E, H and U are knocked out of place (in hundredths of
   an em); drag them back, or nudge with the buttons. M and L are glued down. */
const MOVABLE = [1, 2, 3];
const scramble = () => MOVABLE.map(() => (5 + Math.floor(Math.random() * 8)) * (Math.random() < 0.5 ? -1 : 1));
const letters = () => [...document.querySelectorAll<HTMLElement>(".name-l1 .ltr")];

function verdict(score: number) {
  if (score === 100) return "Suspicious. Did you read the source?";
  if (score >= 90) return "The typesetter nods.";
  if (score >= 60) return "Legible. Printable, even.";
  return "A bold choice. The original is on file.";
}

export function Kern({ onClose }: { onClose: () => void }) {
  const [off, setOff] = useState<number[]>(scramble);
  const [score, setScore] = useState<number | null>(null);
  const live = useRef(off);
  live.current = off;

  // paint the offsets onto the real letters
  useEffect(() => {
    const ls = letters();
    MOVABLE.forEach((n, i) => ls[n]?.style.setProperty("translate", `${(off[i] / 100).toFixed(4)}em 0`));
  }, [off]);

  useEffect(() => {
    const name = document.querySelector<HTMLElement>(".name");
    const ls = letters();
    if (!name) return;
    name.dataset.kern = "on";
    name.style.setProperty("--w", "1");
    const undo: (() => void)[] = [];
    MOVABLE.forEach((n, i) => {
      const el = ls[n];
      if (!el) return;
      const down = (e: PointerEvent) => {
        const x0 = e.clientX;
        const from = live.current[i];
        const em = parseFloat(getComputedStyle(el).fontSize) || 1;
        el.setPointerCapture(e.pointerId);
        const move = (m: PointerEvent) => {
          const v = Math.max(-30, Math.min(30, from + ((m.clientX - x0) / em) * 100));
          setScore(null);
          setOff((o) => o.map((p, k) => (k === i ? v : p)));
        };
        const up = () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerup", up);
          el.removeEventListener("pointercancel", up);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
      };
      el.addEventListener("pointerdown", down);
      undo.push(() => el.removeEventListener("pointerdown", down));
    });
    return () => {
      undo.forEach((f) => f());
      delete name.dataset.kern;
      ls.forEach((el) => el.style.removeProperty("translate"));
    };
  }, []);

  const nudge = (i: number, by: number) => {
    setScore(null);
    setOff((o) => o.map((p, k) => (k === i ? Math.max(-30, Math.min(30, Math.round(p) + by)) : p)));
  };
  const check = () => {
    const total = off.reduce((s, v) => s + Math.abs(v), 0);
    setScore(Math.max(0, Math.round(100 - total * 3)));
  };
  const again = () => {
    setScore(null);
    setOff(scramble());
  };

  return (
    <div className="kern" role="group" aria-label="Kerning test">
      <p className="kern-brief">
        <strong>Kerning test.</strong> Someone bumped the press: E, H and U have slipped. Drag them back, or nudge
        them here.
      </p>
      <div className="kern-row">
        {MOVABLE.map((n, i) => (
          <div key={n} className="kern-ltr">
            <button type="button" aria-label={`Move ${"MEHUL"[n]} left`} onClick={() => nudge(i, -1)}>
              <Arrow flip />
            </button>
            <span aria-hidden="true">{"MEHUL"[n]}</span>
            <button type="button" aria-label={`Move ${"MEHUL"[n]} right`} onClick={() => nudge(i, 1)}>
              <Arrow />
            </button>
          </div>
        ))}
      </div>
      <div className="kern-row">
        <button type="button" className="press-btn solid" onClick={check}>
          Check it
        </button>
        <button type="button" className="press-btn" onClick={again}>
          Scramble again
        </button>
        <button type="button" className="press-btn" onClick={onClose}>
          Done
        </button>
      </div>
      <p className="kern-score" role="status">
        {score === null ? "" : `${score} out of 100. ${verdict(score)}`}
      </p>
    </div>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={flip ? { rotate: "180deg" } : undefined}>
      <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
