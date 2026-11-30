"use client";

import { useRef, useState } from "react";

const LINES = ["Refill requested.", "Refill denied. Ship first.", "Fine. One more.", "That's the limit. The drawing has to stay legible."];

function Ring({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" width="80" height="80" className={`coffee-ring ${className}`} aria-hidden>
      <g filter="url(#coffee-rough)" fill="none" stroke="#7a5230" strokeOpacity="0.22" strokeLinecap="round">
        <circle cx="40" cy="40" r="30" strokeWidth="5" strokeDasharray="150 9 24 6" />
        <circle cx="40" cy="40" r="24.5" strokeWidth="1.5" strokeDasharray="60 12 70 20" />
      </g>
    </svg>
  );
}

/* Somebody put a mug down on the drawing. It answers back, four times. */
export function Coffee() {
  const [n, setN] = useState(0);
  const [line, setLine] = useState("");
  const timer = useRef(0);

  return (
    <div className="coffee">
      <button
        type="button"
        data-qa="coffee"
        aria-label="Coffee ring"
        disabled={n >= LINES.length}
        onClick={() => {
          setLine(LINES[n]);
          setN(n + 1);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setLine(""), 3000);
        }}
        className="relative block h-20 w-14 shrink-0 overflow-hidden lg:w-20 lg:overflow-visible"
      >
        <Ring />
        {n >= 3 && <Ring className="coffee-second" />}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id="coffee-rough" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
          </filter>
        </svg>
      </button>
      <p data-qa="coffee-line" aria-live="polite" className="num min-w-0 max-w-[13rem] text-right text-xs leading-snug text-muted lg:text-left">
        {line}
      </p>
    </div>
  );
}
