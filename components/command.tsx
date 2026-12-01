"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/lib/content";
import { INKS, LEVELS, getPlate, resetPlate, setPlate } from "@/lib/plate";

type Item = { id: string; group: string; label: string; hint?: string; run: () => void | string };

const go = (hash: string) => () => {
  document.querySelector(hash)?.scrollIntoView();
  history.replaceState(null, "", hash);
};
const open = (href: string) => () => {
  window.open(href, "_blank", "noopener,noreferrer");
};

function items(): Item[] {
  return [
    { id: "work", group: "Go to", label: "Work", run: go("#work") },
    { id: "projects", group: "Go to", label: "Projects", run: go("#projects") },
    { id: "awards", group: "Go to", label: "Awards", run: go("#awards") },
    { id: "now", group: "Go to", label: "Right now", run: go("#now") },
    { id: "contact", group: "Go to", label: "Contact", run: go("#contact") },
    { id: "cv", group: "Open", label: "CV", hint: "new tab", run: open(profile.cv) },
    { id: "github", group: "Open", label: "GitHub", hint: "new tab", run: open(profile.github) },
    { id: "linkedin", group: "Open", label: "LinkedIn", hint: "new tab", run: open(profile.linkedin) },
    {
      id: "copy",
      group: "Open",
      label: "Copy email address",
      hint: profile.email,
      run: () => {
        navigator.clipboard?.writeText(profile.email).catch(() => {});
        return `Email copied. All ${profile.email.length} characters, losslessly.`;
      },
    },
    ...INKS.map((k, i) => ({
      id: `ink-${k.id}`,
      group: "Plate",
      label: `Ink: ${k.name}`,
      hint: "re-inks the page",
      run: () => setPlate({ ink: i }),
    })),
    ...LEVELS.map((n) => ({
      id: `levels-${n}`,
      group: "Plate",
      label: `Levels: ${n}`,
      hint: n === 2 ? "true 1-bit" : undefined,
      run: () => setPlate({ levels: n }),
    })),
    {
      id: "negative",
      group: "Plate",
      label: "Toggle negative",
      hint: "swap paper and ink",
      run: () => setPlate({ negative: !getPlate().negative }),
    },
    { id: "reset", group: "Plate", label: "Reset the plate", run: resetPlate },
    {
      id: "print",
      group: "Do",
      label: "Print this page",
      hint: "black ink, toner-friendly",
      run: () => {
        setTimeout(() => window.print(), 60);
      },
    },
    {
      id: "game",
      group: "Do",
      label: "Play Threshold",
      hint: "footer",
      run: () => {
        document.querySelector<HTMLElement>("#threshold")?.scrollIntoView();
        setTimeout(() => document.querySelector<HTMLButtonElement>("[data-game-start]")?.focus(), 300);
      },
    },
  ];
}

export function Command({ open: isOpen, onClose }: { open: boolean; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState("");
  const all = useMemo(items, []);
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return all.filter((it) => words.every((w) => `${it.group} ${it.label} ${it.hint ?? ""}`.toLowerCase().includes(w)));
  }, [all, q]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (isOpen && !d.open) {
      setQ("");
      setSel(0);
      d.showModal();
      input.current?.focus();
    } else if (!isOpen && d.open) d.close();
  }, [isOpen]);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  function run(it: Item | undefined) {
    if (!it) return;
    onClose();
    dlg.current?.close();
    const msg = it.run();
    if (typeof msg === "string") setToast(msg);
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => (s + 1) % Math.max(1, shown.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => (s - 1 + shown.length) % Math.max(1, shown.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(shown[sel]);
    }
  }

  let lastGroup = "";
  return (
    <>
      <dialog
        ref={dlg}
        className="cmd"
        aria-label="Command palette"
        onClose={onClose}
        onClick={(e) => e.target === dlg.current && dlg.current?.close()}
      >
        <div className="flex items-center gap-2 border-b-2 border-fg px-3">
          <span aria-hidden className="meta">
            &gt;
          </span>
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={onKey}
            className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted"
            placeholder="Type a command"
            aria-label="Command"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={shown[sel] ? `cmd-${shown[sel].id}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="meta border border-fg px-1.5">esc</kbd>
        </div>
        <div ref={list} id="cmd-list" role="listbox" aria-label="Commands" className="overflow-y-auto overscroll-contain py-1">
          {shown.length === 0 && (
            <p className="meta px-4 py-5">No command matches. The threshold was too high.</p>
          )}
          {shown.map((it, i) => {
            const head = it.group !== lastGroup;
            lastGroup = it.group;
            return (
              <div key={it.id}>
                {head && <div className="meta px-4 pb-1 pt-3 text-muted">{it.group}</div>}
                <button
                  type="button"
                  id={`cmd-${it.id}`}
                  role="option"
                  aria-selected={i === sel}
                  tabIndex={-1}
                  className="cmd-item"
                  onPointerMove={() => setSel(i)}
                  onClick={() => run(it)}
                >
                  <span>{it.label}</span>
                  {it.hint && <span className="meta truncate opacity-80">{it.hint}</span>}
                </button>
              </div>
            );
          })}
        </div>
      </dialog>
      <div aria-live="polite">{toast && <div className="toast">{toast}</div>}</div>
    </>
  );
}
