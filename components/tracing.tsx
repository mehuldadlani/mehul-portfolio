"use client";

import { useState } from "react";

/* Outlines are in % of the plate (the OpenArc window screenshot). `at` is how
   far the sheet has to be pulled before the note counts as traced. */
const MARKS = [
  { at: 10, box: { left: "0.6%", top: "9%", width: "17.8%", height: "45%" }, badge: { left: "10%", top: "56%" } },
  { at: 58, box: { left: "19%", top: "1.5%", width: "80.2%", height: "89.5%" }, badge: { left: "56%", top: "4%" } },
  { at: 90, box: { left: "0.3%", top: "0.5%", width: "99.4%", height: "99%" }, badge: { left: "90%", top: "92%" } },
];

/* A sheet of tracing paper over plate 1. Pull it across to trace the notes.
   The control is a native range input laid over the plate, so mouse, touch
   and arrow keys all work and a vertical swipe still scrolls the page. */
export function TracedPlate({ children, caption, notes }: { children: React.ReactNode; caption: React.ReactNode; notes: string[] }) {
  const [p, setP] = useState(34);
  const traced = MARKS.filter((m) => p >= m.at).length;

  return (
    <figure data-qa="tracing">
      <div className="tracing" style={{ "--p": `${p}%` } as React.CSSProperties}>
        {children}
        <div className="trace-sheet" aria-hidden>
          {MARKS.map((m, i) => (
            <span key={i}>
              <i style={m.box} />
              <b className="num" style={m.badge}>
                {i + 1}
              </b>
            </span>
          ))}
        </div>
        <span className="trace-edge" aria-hidden>
          <svg width="12" height="16" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 3 1 8l3.5 5M7.5 3 11 8l-3.5 5" />
          </svg>
        </span>
        <input
          type="range"
          data-qa="trace-range"
          min={0}
          max={100}
          step={2}
          value={p}
          onChange={(e) => setP(Number(e.target.value))}
          aria-label="Tracing paper over plate 1. Pull it across to reveal the notes"
          aria-valuetext={`${traced} of ${notes.length} notes traced`}
          className="trace-range"
        />
      </div>
      <figcaption className="mt-2 text-sm text-faint">{caption}</figcaption>
      <p className="trace-hint mt-3 text-sm font-medium">Tracing paper. Drag it across the plate.</p>
      <ol className="mt-2 space-y-1.5 text-sm leading-snug">
        {notes.map((n, i) => (
          <li key={n} data-qa="trace-note" data-traced={p >= MARKS[i].at} className="trace-note grid grid-cols-[1.5rem_1fr]">
            <span className="num text-xs font-bold leading-[1.6]" aria-hidden>
              {i + 1}
            </span>
            <span>{n}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
