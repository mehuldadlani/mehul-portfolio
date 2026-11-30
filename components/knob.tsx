"use client";

import { useRef } from "react";
import { sound } from "@/lib/sound";

type Props = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  valueText?: string;
  /* the visitor kept turning past an end stop: 1 = past max, -1 = past min */
  onOverTravel?: (dir: 1 | -1) => void;
  /* px of drag for the full range */
  travel?: number;
};

const SWEEP = 270; // degrees of rotation, -135 to +135
const TICKS = 13;

export function Knob({
  label,
  min,
  max,
  step,
  value,
  onChange,
  valueText,
  onOverTravel,
  travel = 180,
}: Props) {
  const drag = useRef<{ x: number; y: number; start: number } | null>(null);
  const lastOver = useRef(0);

  const over = (dir: 1 | -1) => {
    const now = Date.now();
    if (!onOverTravel || now - lastOver.current < 700) return;
    lastOver.current = now;
    onOverTravel(dir);
  };

  const snap = (v: number) => {
    const s = Math.round((v - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(s.toFixed(4))));
  };

  const commit = (next: number) => {
    const v = snap(next);
    if (v !== value) {
      sound.play("detent");
      onChange(v);
    }
  };

  const angle = ((value - min) / (max - min)) * SWEEP - SWEEP / 2;

  return (
    <div className="relative grid h-24 w-24 flex-none sm:h-28 sm:w-28 place-items-center">
      <svg viewBox="0 0 112 112" className="absolute inset-0 h-full w-full" aria-hidden>
        {Array.from({ length: TICKS }, (_, i) => {
          const a = (i / (TICKS - 1)) * SWEEP - SWEEP / 2;
          const lit = a <= angle + 0.01;
          return (
            <line
              key={i}
              x1="56"
              y1="3"
              x2="56"
              y2={i % 3 === 0 ? 10 : 8}
              transform={`rotate(${a} 56 56)`}
              stroke={lit ? "var(--signal)" : "rgb(255 255 255 / 0.28)"}
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div
        className="knob"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        aria-orientation="vertical"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, start: value };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const delta = e.clientX - d.x - (e.clientY - d.y);
          const next = d.start + (delta / travel) * (max - min);
          commit(next);
          if (next > max + step) over(1);
          else if (next < min - step) over(-1);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const big = step * 3;
          const map: Record<string, number> = {
            ArrowUp: value + step,
            ArrowRight: value + step,
            ArrowDown: value - step,
            ArrowLeft: value - step,
            PageUp: value + big,
            PageDown: value - big,
            Home: min,
            End: max,
          };
          if (e.key in map) {
            e.preventDefault();
            commit(map[e.key]);
            // pressing on at the limit (Home and End only travel to it)
            if (value === max && map[e.key] > max) over(1);
            else if (value === min && map[e.key] < min) over(-1);
          }
        }}
      >
        <div className="knob-cap" style={{ transform: `rotate(${angle}deg)` }} />
      </div>
    </div>
  );
}
