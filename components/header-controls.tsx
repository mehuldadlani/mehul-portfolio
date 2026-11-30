"use client";

import { useSyncExternalStore } from "react";
import { openPalette } from "@/lib/bus";
import { sound } from "@/lib/sound";
import { theme } from "@/lib/theme";
import { Speaker } from "@/components/icons";

export function HeaderControls() {
  const on = useSyncExternalStore(sound.subscribe, sound.getSnapshot, sound.getServerSnapshot);
  const flipped = useSyncExternalStore(theme.subscribe, theme.getSnapshot, theme.getServerSnapshot);
  return (
    <>
      <button
        type="button"
        aria-pressed={flipped}
        aria-label="Invert the page"
        title="Invert the page"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          theme.toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        }}
        className="press grid h-11 w-11 place-items-center rounded-[10px] text-muted hover:bg-white/8 hover:text-fg"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
        </svg>
      </button>
      <button
        type="button"
        aria-pressed={on}
        aria-label="Interface sound"
        title={on ? "Sound on" : "Sound off"}
        data-sfx="off"
        onClick={() => sound.toggle()}
        className={`press grid h-11 w-11 place-items-center rounded-[10px] hover:bg-white/8 ${
          on ? "text-signal" : "text-muted"
        }`}
      >
        <Speaker on={on} />
      </button>
      <button
        type="button"
        onClick={openPalette}
        aria-label="Open command palette"
        aria-keyshortcuts="Meta+K Control+K"
        className="press flex h-11 items-center gap-1.5 rounded-[10px] border border-line px-3 text-[0.9375rem] font-medium hover:border-line-strong hover:bg-white/8"
      >
        <span className="md:hidden">Menu</span>
        <span className="hidden text-muted md:inline">Search</span>
        <span className="kbd ml-1 hidden md:inline-flex">⌘K</span>
      </button>
    </>
  );
}
