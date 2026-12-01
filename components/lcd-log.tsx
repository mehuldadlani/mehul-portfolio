"use client";

import { useEffect, useState } from "react";
import { LCD_LOG } from "@/lib/bus";

export const NOMINAL = "NOMINAL";

/* The LOG row of the hero readout. Only speaks when the dial is pushed
   past an end stop (see hero-controls); otherwise it reads NOMINAL. */
export function LcdLog() {
  const [line, setLine] = useState(NOMINAL);
  useEffect(() => {
    const on = (e: Event) => setLine((e as CustomEvent<string>).detail);
    window.addEventListener(LCD_LOG, on);
    return () => window.removeEventListener(LCD_LOG, on);
  }, []);
  return (
    <dd data-qa="lcd-log" aria-live="polite" className="min-h-[2.5em] min-w-0 [overflow-wrap:anywhere]">
      {line}
    </dd>
  );
}
