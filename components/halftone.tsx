"use client";

import { useState, type ReactNode } from "react";

/* A screenshot printed as a one-ink halftone. Hover shows the original;
   click, tap or Enter keeps it that way. Without JS it is just the image. */
export function Halftone({ label, children }: { label: string; children: ReactNode }) {
  const [full, setFull] = useState(false);
  return (
    <button
      type="button"
      className="ht"
      aria-pressed={full}
      aria-label={`${label}. Show in full colour`}
      onClick={() => setFull((f) => !f)}
    >
      {children}
    </button>
  );
}
