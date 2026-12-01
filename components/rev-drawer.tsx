"use client";

import { useRef } from "react";
import { play } from "@/lib/sound";

/* The REV letter in the title block. Without JS it is a plain link to Work;
   with JS it opens the revision table in a side drawer. */
export function RevDrawer({ letter, label, children }: { letter: string; label: React.ReactNode; children: React.ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <>
      <a
        href="#work"
        data-qa="rev-btn"
        aria-haspopup="dialog"
        aria-label={`Revision ${letter}. Open the revision history`}
        className="rev-btn absolute inset-0 flex items-end px-2.5 pb-2.5 leading-5"
        onClick={(e) => {
          const d = dlg.current;
          if (!d?.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          d.showModal();
          play("tick");
        }}
      >
        {label}
      </a>
      <dialog
        ref={dlg}
        data-qa="rev-drawer"
        data-lenis-prevent
        aria-labelledby="rev-h"
        className="drawer paper whitespace-normal font-sans text-base"
        onClick={(e) => {
          // the backdrop, or a link that leaves the drawer
          if (e.target === dlg.current || (e.target as HTMLElement).closest("a")) dlg.current?.close();
        }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <h2 id="rev-h" className="font-display text-2xl font-bold leading-none">
            Revision history
          </h2>
          <form method="dialog">
            <button data-qa="rev-close" className="nav-tool inline-flex min-h-11 items-center gap-2 border border-line px-3 text-sm font-semibold hover:border-accent hover:text-accent">
              Close <kbd className="num text-xs text-muted">esc</kbd>
            </button>
          </form>
        </div>
        <div className="px-5 py-5 font-sans text-base text-ink">{children}</div>
      </dialog>
    </>
  );
}
