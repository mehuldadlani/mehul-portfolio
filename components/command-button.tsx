"use client";

/* Opens the command palette. The palette itself is loaded on first use by
   <CommandHost />, which listens for this event and for Cmd/Ctrl+K. */
export const OPEN_EVENT = "dither:command";

export function CommandButton({ className = "", label }: { className?: string; label?: string }) {
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      aria-label={label ? undefined : "Open the command palette"}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      {label ?? <span aria-hidden>⌘K</span>}
    </button>
  );
}
