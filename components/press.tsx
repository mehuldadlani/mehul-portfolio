"use client";

import { useEffect, useRef, useState, type ComponentType, type MouseEvent } from "react";

const INKS = [
  { id: "red", label: "Red and black ink" },
  { id: "pink", label: "Pink and blue ink" },
  { id: "teal", label: "Orange and teal ink" },
];

type Vt = { finished: Promise<unknown> };

/* The press controls under the name: ink colours, the width scrubber and
   the kerning test. All garnish; the row is hidden until JS is running. */
export function Press() {
  const [ink, setInk] = useState("red");
  const [width, setWidth] = useState(100);
  const [open, setOpen] = useState(false);
  const [Kern, setKern] = useState<ComponentType<{ onClose: () => void }> | null>(null);
  const rest = useRef(1);

  useEffect(() => {
    setInk(document.documentElement.dataset.ink ?? "red");
  }, []);

  /* Run the cursor across the name to scrub its axes. Mouse only: touch
     and keyboard get the slider. */
  useEffect(() => {
    const name = document.querySelector<HTMLElement>(".name");
    if (!name) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || name.dataset.kern) return;
      const r = name.getBoundingClientRect();
      const w = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      name.style.setProperty("--w", w.toFixed(3));
    };
    const leave = () => name.style.setProperty("--w", String(rest.current));
    name.addEventListener("pointermove", move);
    name.addEventListener("pointerleave", leave);
    return () => {
      name.removeEventListener("pointermove", move);
      name.removeEventListener("pointerleave", leave);
      name.style.removeProperty("--w");
    };
  }, []);

  const scrub = (v: number) => {
    setWidth(v);
    rest.current = v / 100;
    document.querySelector<HTMLElement>(".name")?.style.setProperty("--w", String(v / 100));
  };

  const print = (id: string, e: MouseEvent<HTMLButtonElement>) => {
    if (id === ink) return;
    const root = document.documentElement;
    const set = () => {
      if (id === "red") delete root.dataset.ink;
      else root.dataset.ink = id;
    };
    const r = e.currentTarget.getBoundingClientRect();
    const start = (document as unknown as { startViewTransition?: (cb: () => void) => Vt }).startViewTransition;
    if (!start || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set();
    } else {
      root.style.setProperty("--vx", `${r.left + r.width / 2}px`);
      root.style.setProperty("--vy", `${r.top + r.height / 2}px`);
      root.classList.add("inking");
      start
        .call(document, set)
        .finished.catch(() => {})
        .then(() => window.setTimeout(() => root.classList.remove("inking"), 700));
    }
    setInk(id);
    try {
      localStorage.setItem("ink", id);
    } catch {}
  };

  const kern = () => {
    if (open) return setOpen(false);
    setOpen(true);
    if (!Kern) import("./kern").then((m) => setKern(() => m.Kern));
  };

  return (
    <>
      <div className="press">
        <div className="press-ink" role="group" aria-label="Ink colours">
          <span className="label">Ink</span>
          {INKS.map((i) => (
            <button
              key={i.id}
              type="button"
              className="swatch"
              data-sw={i.id}
              aria-label={i.label}
              aria-pressed={ink === i.id}
              onClick={(e) => print(i.id, e)}
            >
              <i />
            </button>
          ))}
        </div>
        <label className="press-w">
          <span className="label">Width</span>
          <input
            type="range"
            min={0}
            max={100}
            value={width}
            onChange={(e) => scrub(Number(e.target.value))}
            aria-valuetext={`${Math.round(62 + 0.63 * width)} percent`}
          />
        </label>
        <button type="button" className="press-btn" aria-expanded={open} onClick={kern}>
          {open ? "Stop kerning" : "Kern it yourself"}
        </button>
      </div>
      {open && Kern ? <Kern onClose={() => setOpen(false)} /> : null}
    </>
  );
}
