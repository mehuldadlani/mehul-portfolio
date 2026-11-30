"use client";

import { useEffect, useState } from "react";

const COLS = Array.from({ length: 12 }, (_, i) => i);

/* Service mode: shows the page's own grid, outlines and section sizes.
   Every line of the log is true. If analytics, a cookie banner or a
   carousel is ever added, delete the matching line. */
export default function ServiceMode({ onExit }: { onExit: () => void }) {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const tagged = [...document.querySelectorAll<HTMLElement>("main > section, footer#contact")];
    for (const el of tagged) {
      const r = el.getBoundingClientRect();
      const name = el.id || el.getAttribute("aria-labelledby")?.replace(/-h$/, "") || "section";
      el.dataset.size = `${name.toUpperCase()} ${Math.round(r.width)} x ${Math.round(r.height)}`;
    }

    const fonts = new Set(
      [...document.fonts]
        .filter((f) => f.status === "loaded" && !/fallback/i.test(f.family))
        .map((f) => f.family)
    ).size;
    const cols = window.matchMedia("(min-width: 768px)").matches ? 12 : 4;
    const all = [
      "SERVICE MODE",
      `GRID ........ ${cols} COL OK`,
      `FONTS ....... ${fonts} LOADED`,
      "CAROUSELS ... 0 FOUND",
      "COOKIE BANNER NOT INSTALLED",
      "WARRANTY .... VOID",
      "ESC TO EXIT",
    ];
    const step = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? all.length : 1;
    let shown = 0;
    let timer = 0;
    const print = () => {
      shown = Math.min(all.length, shown + step);
      setLines(all.slice(0, shown));
      if (shown < all.length) timer = window.setTimeout(print, 120);
    };
    timer = window.setTimeout(print, 0);

    return () => {
      window.clearTimeout(timer);
      for (const el of tagged) delete el.dataset.size;
    };
  }, []);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[65]">
        <div className="wrap h-full">
          <div className="grid h-full grid-cols-4 gap-4 md:grid-cols-12 md:gap-8 lg:gap-10">
            {COLS.map((i) => (
              <div key={i} className={`bg-signal/10 ${i > 3 ? "hidden md:block" : ""}`} />
            ))}
          </div>
        </div>
      </div>
      <div
        data-qa="service-log"
        role="log"
        aria-label="Service mode"
        className="theme-device lcd fixed inset-x-3 bottom-3 z-[66] flex items-end justify-between gap-4 p-4 text-[0.9375rem] leading-snug shadow-[0_16px_40px_-12px_rgb(0_0_0/0.7)] sm:right-auto sm:w-[25rem]"
      >
        <ol className="min-h-[9.5em]">
          {lines.map((l) => (
            <li key={l} className="whitespace-pre">
              {l}
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={onExit}
          className="press min-h-11 flex-none rounded-lg border border-signal/60 px-4 uppercase hover:bg-signal/15"
        >
          Exit
        </button>
      </div>
    </>
  );
}
