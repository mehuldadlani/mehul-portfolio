"use client";

import { useSyncExternalStore } from "react";
import { isMarkup, subscribeMarkup, toggleMarkup } from "@/lib/markup";
import { play } from "@/lib/sound";

export function PenIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m4 20 1-4.5L16.5 4l3.5 3.5L8.5 19ZM14 6.5l3.5 3.5" />
    </svg>
  );
}

/* phones have no room for the nav toggle, so the red pen lives by the Work heading */
export function MarkupChip() {
  const on = useSyncExternalStore(subscribeMarkup, isMarkup, () => false);
  return (
    <button
      type="button"
      data-qa="markup-chip"
      aria-pressed={on}
      onClick={() => {
        toggleMarkup();
        play("tick");
      }}
      className="mb-1 inline-flex min-h-11 items-center gap-2 border border-line px-3 text-sm font-semibold text-accent md:hidden"
    >
      <PenIcon />
      Markup
    </button>
  );
}
