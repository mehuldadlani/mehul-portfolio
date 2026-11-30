"use client";

import { useState } from "react";

/* The three cutout shapes notch resolves, drawn to the same origin.
   Sizes are illustrative, not device measurements. */
const shapes = [
  { id: "notch", label: "Notch", w: 132, h: 30, top: 0, r: "0 0 16px 16px" },
  { id: "punch", label: "Hole-punch", w: 22, h: 22, top: 12, r: "50%" },
  { id: "island", label: "Dynamic Island", w: 96, h: 28, top: 11, r: "14px" },
];

export function NotchDemo() {
  const [active, setActive] = useState(2);
  const s = shapes[active];
  return (
    <div>
      <div className="shot relative h-52 overflow-hidden" aria-hidden>
        <div className="absolute inset-x-[12%] top-6 h-72 rounded-[2.2rem] border-2 border-line-strong bg-lcd">
          {[26, 14].map((pad) => (
            <span
              key={pad}
              className="absolute left-1/2 border border-signal transition-all duration-300 ease-out"
              style={{
                width: s.w + pad * 2,
                height: s.h + pad * 2,
                top: s.top - pad,
                marginLeft: -(s.w / 2 + pad),
                borderRadius: s.id === "notch" ? "0 0 40px 40px" : 999,
                opacity: pad === 26 ? 0.35 : 0.7,
              }}
            />
          ))}
          <span
            className="absolute left-1/2 bg-[#2c2c2f] transition-all duration-300 ease-out"
            style={{
              width: s.w,
              height: s.h,
              top: s.top,
              marginLeft: -s.w / 2,
              borderRadius: s.r,
            }}
          />
          <span className="dot absolute inset-x-0 top-24 text-center text-sm uppercase text-signal">
            origin {s.label}
          </span>
        </div>
      </div>
      <div role="group" aria-label="Cutout type" className="mt-3 grid grid-cols-3 gap-2">
        {shapes.map((shape, i) => (
          <button
            key={shape.id}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`press min-h-11 rounded-[10px] border px-2 text-[0.875rem] leading-tight font-semibold transition-colors ${
              i === active
                ? "border-signal bg-signal text-ink"
                : "border-line text-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            {shape.label}
          </button>
        ))}
      </div>
    </div>
  );
}
