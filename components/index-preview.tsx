"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* Cursor-follow preview for the project index. Purely decorative:
   pointer-fine + hover devices only, rows stay fully readable without it.
   The rAF loop runs only while the plate is catching up to the pointer. */
export function IndexPreview({ targetId, children }: { targetId: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const table = document.getElementById(targetId);
    const plate = ref.current;
    if (!table || !plate) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const paint = () => {
      x += (tx - x) * (reduce ? 1 : 0.18);
      y += (ty - y) * (reduce ? 1 : 0.18);
      plate.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(paint) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX + 28;
      ty = e.clientY - 120;
      const row = (e.target as HTMLElement).closest<HTMLElement>("[data-preview]");
      const key = row?.dataset.preview ?? "";
      if (plate.dataset.active !== key) {
        if (!plate.dataset.active) {
          x = tx;
          y = ty;
        }
        plate.dataset.active = key;
      }
      kick();
    };
    const onLeave = () => {
      plate.dataset.active = "";
    };

    table.addEventListener("pointermove", onMove);
    table.addEventListener("pointerleave", onLeave);
    return () => {
      table.removeEventListener("pointermove", onMove);
      table.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [targetId]);

  return (
    <div ref={ref} className="preview" data-active="" aria-hidden="true">
      {children}
    </div>
  );
}
