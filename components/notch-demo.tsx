"use client";

import { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/sound";
import { ArrowUpRight } from "@/components/icons";

/* The three cutout shapes notch resolves, drawn to the same origin.
   Sizes are illustrative, not device measurements. */
const shapes = [
  { id: "notch", label: "Notch", w: 132, h: 30, top: 0, r: "0 0 16px 16px", say: "It's a notch. This is as lively as it gets." },
  { id: "punch", label: "Hole-punch", w: 22, h: 22, top: 12, r: "50%", say: "A hole. Doing its best." },
  { id: "island", label: "Dynamic Island", w: 96, h: 28, top: 11, r: "14px", say: "Incoming: one résumé" },
];

const PILL_MAX = 240;
const PILL_H = 64;
const TAP = 44; // smallest hit area, whatever the shape

/* What the plugin is for: something grows out of the cutout's own
   rectangle. Tap the cutout to expand a live activity from it. */
export function NotchDemo({ cv }: { cv: string }) {
  const [active, setActive] = useState(2);
  const [open, setOpen] = useState(false);
  const [pillW, setPillW] = useState(PILL_MAX); // px, so the width can transition
  const phone = useRef<HTMLDivElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const s = shapes[active];

  // collapse on its own after 6 s, unless the keyboard is inside it
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      if (document.activeElement !== link.current) setOpen(false);
    }, 6000);
    return () => window.clearTimeout(t);
  }, [open, active]);

  const toggle = () => {
    sound.play(open ? "tick" : "ok");
    if (!open && phone.current) setPillW(Math.min(PILL_MAX, phone.current.clientWidth - 24));
    setOpen(!open);
  };

  return (
    <div>
      <div role="group" aria-label="Cutout type" className="grid grid-cols-3 gap-2">
        {shapes.map((shape, i) => (
          <button
            key={shape.id}
            type="button"
            aria-pressed={i === active}
            onClick={() => {
              setActive(i);
              setOpen(false);
            }}
            className={`press min-h-11 rounded-[10px] border px-2 text-[0.875rem] font-semibold leading-tight transition-colors ${
              i === active
                ? "border-signal bg-signal text-ink"
                : "border-line text-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            {shape.label}
          </button>
        ))}
      </div>

      <div className="shot relative mt-3 h-60 overflow-hidden">
        <div
          ref={phone}
          className="absolute inset-x-[12%] top-6 h-72 rounded-[2.2rem] border-2 border-line-strong bg-lcd"
        >
          {[26, 14].map((pad) => (
            <span
              key={pad}
              aria-hidden
              className="cutout-move absolute left-1/2 -translate-x-1/2 border border-signal"
              style={{
                width: s.w + pad * 2,
                height: s.h + pad * 2,
                top: s.top - pad,
                borderRadius: s.id === "notch" ? "0 0 40px 40px" : 999,
                opacity: open ? 0 : pad === 26 ? 0.35 : 0.7,
              }}
            />
          ))}

          {/* the cutout itself; grows into the live activity from its own rectangle */}
          <div
            className="cutout-move absolute left-1/2 -translate-x-1/2 overflow-hidden bg-[#2c2c2f]"
            style={{
              width: open ? pillW : s.w,
              height: open ? PILL_H : s.h,
              top: s.top,
              borderRadius: open ? (s.id === "notch" ? "0 0 22px 22px" : "22px") : s.r,
            }}
          >
            {open && (
              <p
                aria-live="polite"
                className={`cutout-say flex h-full items-center pl-4 text-[0.8125rem] font-semibold leading-tight text-[#f2f1ec] ${
                  s.id === "island" ? "pr-[5.75rem]" : "pr-4"
                }`}
              >
                {s.say}
              </p>
            )}
          </div>

          {/* hit area: at least 44 px, sits over the cutout (and the whole pill when open) */}
          <button
            type="button"
            data-qa="cutout"
            data-sfx="off"
            aria-expanded={open}
            aria-label={open ? "Collapse into the cutout" : "Expand from the cutout"}
            onClick={toggle}
            className="absolute left-1/2 z-10 -translate-x-1/2 cursor-pointer rounded-[22px]"
            style={
              open
                ? { width: pillW, height: PILL_H, top: s.top }
                : {
                    width: Math.max(s.w, TAP),
                    height: Math.max(s.h, TAP),
                    top: s.top - (Math.max(s.h, TAP) - s.h) / 2,
                  }
            }
          />

          {open && s.id === "island" && (
            <a
              ref={link}
              href={cv}
              target="_blank"
              rel="noreferrer"
              className="cutout-say absolute z-20 flex h-11 items-center gap-0.5 rounded-full bg-signal px-3 text-[0.8125rem] font-semibold text-ink"
              style={{ top: s.top + (PILL_H - TAP) / 2, right: `calc(50% - ${pillW / 2 - 10}px)` }}
            >
              Open <ArrowUpRight width={14} height={14} />
            </a>
          )}

          <span className="dot absolute inset-x-2 top-28 text-center text-sm uppercase text-signal">
            origin {s.label}
            {open && `, w ${s.w} h ${s.h}`}
          </span>
        </div>
      </div>
      <p className="mt-2 text-[0.75rem] text-faint">
        Tap the cutout. Sizes are illustrative, not device measurements.
      </p>
    </div>
  );
}
