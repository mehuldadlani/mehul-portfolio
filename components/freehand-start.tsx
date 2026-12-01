"use client";

import { useEffect, useRef } from "react";

/* The only part of the footer game that ships with the page: a button. The
   game itself (components/freehand.ts) is fetched on the first press. */
export function FreehandStart() {
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const best = Number(window.localStorage.getItem("md-freehand"));
      const cell = btn.current?.closest("[data-fh=root]")?.querySelector("[data-fh=best]");
      if (best > 0 && cell) cell.textContent = String(best);
    } catch {
      /* storage blocked: no best on file */
    }
  }, []);

  return (
    <button
      ref={btn}
      type="button"
      data-fh="start"
      data-qa="fh-start"
      className="btn btn-redline"
      onClick={() => {
        const root = btn.current?.closest<HTMLElement>("[data-fh=root]");
        if (root) void import("@/components/freehand").then((m) => m.begin(root));
      }}
    >
      Pick up the pencil
    </button>
  );
}
