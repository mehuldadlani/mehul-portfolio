"use client";

import { useSyncExternalStore } from "react";
import { play } from "@/lib/sound";
import { MAX_STAMPS, addStamp, noStamps, stampState, subscribeStamps } from "@/lib/stamp";

const LINES = [
  "Awaiting a reviewer.",
  "Approved. That was quick.",
  "Approved twice. Now it's notarised.",
  "Three stamps. The drawing is not getting more approved.",
  "Ink's low. He's still approved.",
];
const CLEARED = "Stamps removed. Approval withdrawn, technically.";

/* The body of the CHECKED BY row. Before hydration it is the empty box, at the
   same height, so stamping never moves the title block. */
export function StampRow() {
  const { stamps, date, fresh, cleared } = useSyncExternalStore(subscribeStamps, stampState, noStamps);
  const n = stamps.length;
  const out = n >= MAX_STAMPS;

  return (
    <dd className="grid grid-cols-[5.25rem_1fr] gap-x-2">
      <button
        type="button"
        data-qa="stamp-btn"
        disabled={out}
        onClick={() => {
          addStamp();
          play("stamp");
        }}
        className="stamp-btn nav-tool inline-flex items-center justify-center gap-1.5 self-end border border-line text-sm font-semibold transition-colors hover:border-accent hover:text-accent disabled:border-line-soft disabled:text-faint"
      >
        {!out && (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9.5 3h5v5.5c0 1.5 3.5 2.5 3.5 5.5H6c0-3 3.5-4 3.5-5.5ZM5 17h14v3H5Z" />
          </svg>
        )}
        {out ? "Out of ink" : "Approve"}
      </button>
      <div data-qa="stamp-box" className="relative grid h-16 place-items-center border border-dashed border-line">
        {n === 0 && <span className="num text-xs text-faint">stamp here</span>}
        {stamps.map((s, i) => (
          <span
            key={i}
            data-qa="stamp"
            data-rot={s.rot}
            className="absolute left-1/2 top-1/2 w-[156px]"
            style={{ transform: `translate(calc(-50% + ${s.dx}px), calc(-50% + ${s.dy}px)) rotate(${s.rot}deg)`, opacity: i === MAX_STAMPS - 1 ? 0.35 : 1 }}
          >
            <svg viewBox="0 0 156 44" className={`block w-full text-redline ${i >= fresh ? "stamp-in" : ""}`} role="img" aria-label={`Approved. Checked by you, ${date}`}>
              <g filter="url(#stamp-ink)" fill="none" stroke="currentColor">
                <rect x="1.5" y="1.5" width="153" height="41" rx="5" strokeWidth="2.2" />
                <rect x="5.5" y="5.5" width="145" height="33" rx="2.5" strokeWidth="1" />
                <text x="78" y="23.5" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="var(--font-display)" fontWeight="700" fontSize="17" letterSpacing="2.4">
                  APPROVED
                </text>
                <text x="78" y="34.5" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="var(--font-mono)" fontWeight="500" fontSize="7.4">
                  CHECKED BY YOU · {date}
                </text>
              </g>
            </svg>
          </span>
        ))}
        {/* slightly uneven ink, static */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id="stamp-ink" x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" />
          </filter>
        </svg>
      </div>
      <p data-qa="stamp-status" aria-live="polite" className="num col-span-2 mt-1.5 min-h-[2.1rem] text-xs leading-[1.4] text-ink">
        {cleared && n === 0 ? CLEARED : LINES[n]}
      </p>
    </dd>
  );
}
