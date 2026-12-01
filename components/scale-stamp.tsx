"use client";

import { useEffect, useState } from "react";

const REST = "Applies to browser zoom too.";

/* "Do not scale drawing" is on every real drawing. This one notices.
   Desktop zoom shows up as devicePixelRatio and the viewport width moving in
   opposite directions (a monitor change moves only the first); pinch zoom
   shows up as visualViewport.scale. Browsers that report neither leave the
   stamp as plain furniture. */
export function ScaleStamp() {
  const [pct, setPct] = useState(100);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    let base = { dpr: window.devicePixelRatio, iw: window.innerWidth };
    let zoom = 1;
    const read = () => {
      const dpr = window.devicePixelRatio;
      const iw = window.innerWidth;
      if (Math.abs(dpr - base.dpr * zoom) > 0.001) {
        const z = dpr / base.dpr;
        // zoomed: the same window now holds 1/z as many CSS px
        if (Math.abs((iw * z) / base.iw - 1) < 0.06) zoom = z;
        else base = { dpr: dpr / zoom, iw: iw * zoom };
      } else base = { dpr: base.dpr, iw: iw * zoom };
      const next = Math.round(zoom * (window.visualViewport?.scale ?? 1) * 100);
      setPct((prev) => {
        if (prev !== next) setTouched(true);
        return next;
      });
    };
    window.addEventListener("resize", read);
    window.visualViewport?.addEventListener("resize", read);
    return () => {
      window.removeEventListener("resize", read);
      window.visualViewport?.removeEventListener("resize", read);
    };
  }, []);

  const scaled = pct !== 100;
  const line = !touched
    ? REST
    : pct > 100
      ? "You scaled the drawing. The stamp was right there."
      : pct < 100
        ? "Smaller is still scaling."
        : "Back to 1:1. We will say no more about it.";

  return (
    <div className="px-4 py-4 md:px-8">
      <p
        data-qa="scale-stamp"
        data-scaled={scaled}
        className={`inline-block -rotate-2 border-2 px-2.5 py-1.5 font-display text-[0.95rem] font-bold uppercase leading-tight tracking-[0.08em] text-accent ${scaled ? "scale-stamp-hit border-accent" : "border-accent/70"}`}
        key={scaled ? pct : "rest"}
      >
        {scaled ? (
          <>
            Scaled to <span className="num">{pct}%</span>
          </>
        ) : (
          "Do not scale drawing"
        )}
      </p>
      <p data-qa="scale-line" aria-live="polite" className="mt-2.5 min-h-[2.6em] text-sm leading-snug text-muted">
        {line}
      </p>
    </div>
  );
}
