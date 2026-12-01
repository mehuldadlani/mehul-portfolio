"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { profile } from "@/lib/content";
import { play, setSound, soundEnabled, subscribe } from "@/lib/sound";
import { isVellum, subscribePrint, togglePrint } from "@/lib/print";
import { drawMarks, isMarkup, subscribeMarkup, toggleMarkup } from "@/lib/markup";
import { clearStamps } from "@/lib/stamp";
import { PenIcon } from "@/components/markup-chip";

type Cmd = {
  id: string;
  group: "Go to" | "Open" | "Do";
  label: string;
  words?: string;
  hint?: string;
  stay?: boolean;
  run: () => void;
};

const emit = () => () => {};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const finePointer = () => window.matchMedia("(pointer: fine)").matches;
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.matches("input:not([type=range]),textarea,select") || t.isContentEditable);

/* ⌘K chip, sound toggle and the palette itself. Sits in the nav. */
export function Tools() {
  const dlg = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const sound = useSyncExternalStore(subscribe, soundEnabled, () => false);
  const mac = useSyncExternalStore(emit, isMac, () => true);
  const vellum = useSyncExternalStore(subscribePrint, isVellum, () => false);
  const markup = useSyncExternalStore(subscribeMarkup, isMarkup, () => false);
  const fine = useSyncExternalStore(emit, finePointer, () => false);

  const cmds = useMemo<Cmd[]>(() => {
    // a real anchor click, so smooth scrolling and scroll-margin both apply
    const go = (id: string) => () => {
      const a = document.createElement("a");
      a.href = `#${id}`;
      document.body.append(a);
      a.click();
      a.remove();
    };
    const ext = (href: string) => () => {
      window.open(href, "_blank", "noopener,noreferrer");
    };
    return [
      { id: "work", group: "Go to", label: "Work", words: "experience jobs revision history", run: go("work") },
      { id: "projects", group: "Go to", label: "Projects", words: "openarc notch applyos", run: go("projects") },
      { id: "awards", group: "Go to", label: "Awards", words: "hackathons education stack", run: go("awards") },
      { id: "contact", group: "Go to", label: "Contact", words: "email hire", run: go("contact") },
      { id: "cv", group: "Open", label: "CV", words: "resume résumé", hint: "cv.mehuldadlani.dev", run: ext(profile.cv) },
      { id: "p-openarc", group: "Open", label: "OpenArc drawing", words: "project mac browser swift", run: go("openarc") },
      { id: "p-klydo", group: "Open", label: "Klydo case study", words: "project flutter", hint: "klydo.mehuldadlani.dev", run: ext("https://klydo.mehuldadlani.dev") },
      { id: "p-notch", group: "Open", label: "notch on pub.dev", words: "project flutter plugin", hint: "pub.dev", run: ext("https://pub.dev/packages/notch") },
      { id: "github", group: "Open", label: "GitHub", hint: `@${profile.githubHandle}`, run: ext(profile.github) },
      { id: "linkedin", group: "Open", label: "LinkedIn", run: ext(profile.linkedin) },
      {
        id: "copy",
        group: "Do",
        label: "Copy email",
        words: "contact mail",
        hint: profile.email,
        run: () => {
          navigator.clipboard?.writeText(profile.email).then(() => {
            setCopied(true);
            play("ok");
            window.setTimeout(() => setCopied(false), 1600);
          });
        },
        stay: true,
      },
      {
        id: "print",
        group: "Do",
        label: vellum ? "Switch print to cyanotype" : "Switch print to vellum",
        words: "theme light dark blueprint paper",
        run: () => {
          togglePrint();
          play("snap");
        },
      },
      {
        id: "markup",
        group: "Do",
        label: markup ? "Hide reviewer's markup" : "Show reviewer's markup",
        words: "red pen notes review annotations",
        hint: fine ? "M" : undefined,
        run: () => {
          toggleMarkup();
          play("tick");
        },
      },
      {
        id: "pencil",
        group: "Do",
        label: "Pencil: doodle on the table",
        words: "draw sketch scribble pen eraser",
        hint: fine ? "P" : undefined,
        run: () => {
          void import("@/components/pencil").then((m) => m.togglePencil());
        },
      },
      {
        id: "print-set",
        group: "Do",
        label: "Print the drawing set",
        words: "printer paper pdf cover sheet hard copy",
        hint: "with a cover sheet",
        run: () => {
          // plates further down are lazy; a print must not have holes in it
          const imgs = [...document.images];
          imgs.forEach((i) => (i.loading = "eager"));
          const loaded = Promise.all(imgs.map((i) => i.decode().catch(() => {})));
          void Promise.race([loaded, new Promise((r) => window.setTimeout(r, 2500))]).then(() => window.print());
        },
      },
      ...(fine ? [{ id: "ruler", group: "Do" as const, label: "Ruler (hold Shift)", words: "measure dimension pixels", hint: "hold Shift, move the pointer", run: () => {} }] : []),
      {
        id: "stamps",
        group: "Do",
        label: "Clear stamps",
        words: "approval approve title block reset",
        run: () => {
          clearStamps();
          play("snap");
        },
      },
      {
        id: "sound",
        group: "Do",
        label: sound ? "Turn sound off" : "Turn sound on",
        words: "audio mute",
        run: () => {
          setSound(!sound);
        },
        stay: true,
      },
    ];
  }, [sound, vellum, markup, fine]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return cmds;
    return cmds.filter((c) => `${c.label} ${c.words ?? ""} ${c.group}`.toLowerCase().includes(s));
  }, [q, cmds]);

  const idx = Math.min(active, Math.max(shown.length - 1, 0));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const d = dlg.current;
        if (!d) return;
        if (d.open) d.close();
        else show();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || dlg.current?.open) return;
      if (e.repeat) return;
      if (e.key.toLowerCase() === "m") {
        toggleMarkup();
        play("tick");
      }
      if (e.key.toLowerCase() === "p") void import("@/components/pencil").then((m) => m.togglePencil());
    };
    window.addEventListener("keydown", onKey);
    // a tab that reloads with markup on still needs its marks drawn
    if (isMarkup()) drawMarks();
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* the ruler is its own chunk, fetched on the first Shift press with a mouse */
  useEffect(() => {
    if (!finePointer()) return;
    const at = { x: 0, y: 0 };
    let held = false;
    let asked = false;
    const move = (e: PointerEvent) => {
      at.x = e.clientX;
      at.y = e.clientY;
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "Shift") held = false;
    };
    const down = (e: KeyboardEvent) => {
      if (e.key !== "Shift") return;
      held = true;
      if (asked) return;
      asked = true;
      void import("@/components/ruler").then((m) => {
        m.startRuler(at.x, at.y, held);
        stop();
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return stop;
  }, []);

  function show() {
    setQ("");
    setActive(0);
    setOpen(true);
    dlg.current?.showModal();
    play("tick");
  }

  function run(c: Cmd | undefined) {
    if (!c) return;
    // close first: while the dialog is modal the page behind it is inert
    if (!c.stay) dlg.current?.close();
    c.run();
  }

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = shown.length;
      if (!n) return;
      const next = (idx + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      setActive(next);
      play("tick");
      list.current?.querySelector(`[data-i="${next}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(shown[idx]);
    }
  }

  let lastGroup = "";

  return (
    <>
      <button
        type="button"
        onClick={() => setSound(!sound)}
        aria-pressed={sound}
        className="nav-tool hidden items-center gap-2 whitespace-nowrap px-2 text-sm text-muted transition-colors hover:text-ink md:inline-flex"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
          {sound ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}
        </svg>
        <span className="sr-only lg:not-sr-only">
          Sound <span className="num text-xs">{sound ? "on" : "off"}</span>
        </span>
      </button>

      <button
        type="button"
        onClick={(e) => {
          togglePrint({ x: e.clientX, y: e.clientY });
          play("snap");
        }}
        aria-pressed={vellum}
        aria-label="Switch between the cyanotype and vellum prints"
        className="nav-tool hidden items-center gap-2 whitespace-nowrap px-2 text-sm text-muted transition-colors hover:text-ink md:inline-flex"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <rect x="4" y="4" width="16" height="16" />
          <path d="M4 20 20 4v16Z" fill="currentColor" />
        </svg>
        <span className="sr-only lg:not-sr-only">{vellum ? "Vellum" : "Cyanotype"}</span>
      </button>

      <button
        type="button"
        data-qa="markup-btn"
        onClick={() => {
          toggleMarkup();
          play("tick");
        }}
        aria-pressed={markup}
        aria-label="Reviewer's markup"
        aria-keyshortcuts="M"
        className={`nav-tool hidden items-center gap-2 whitespace-nowrap px-2 text-sm transition-colors hover:text-ink md:inline-flex ${markup ? "text-accent" : "text-muted"}`}
      >
        <PenIcon />
        <span className="sr-only xl:not-sr-only">Markup</span>
      </button>

      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-label="Open the index"
        data-qa="index-btn"
        className="nav-tool inline-flex h-11 w-11 items-center justify-center gap-2 whitespace-nowrap border-line text-sm text-muted transition-colors hover:border-accent hover:text-ink md:h-auto md:w-auto md:border md:px-2.5"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden className="md:hidden">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span className="hidden md:inline">Index</span>
        <kbd className="num hidden text-xs text-ink lg:inline">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>

      <dialog
        ref={dlg}
        className="palette paper"
        data-lenis-prevent
        aria-label="Command index"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current?.close();
        }}
      >
        {open && (
          <div className="flex max-h-[70vh] flex-col">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <span className="field" aria-hidden>
                Index
              </span>
              <input
                autoFocus
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                placeholder="Jump to a sheet, open a link…"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={shown[idx] ? `cmd-${shown[idx].id}` : undefined}
                aria-label="Search commands"
                className="h-13 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-faint"
              />
              <kbd className="num border border-line px-1.5 py-0.5 text-xs text-muted">esc</kbd>
            </div>
            <ul ref={list} id="palette-list" role="listbox" aria-label="Commands" className="overflow-y-auto p-2">
              {shown.length === 0 && <li className="px-3 py-6 text-center text-muted">Nothing on file for “{q}”.</li>}
              {shown.map((c, i) => {
                const head = c.group !== lastGroup;
                lastGroup = c.group;
                const on = i === idx;
                return (
                  <li key={c.id} role="presentation">
                    {head && <div className="field px-3 pb-1 pt-3">{c.group}</div>}
                    <div
                      id={`cmd-${c.id}`}
                      role="option"
                      aria-selected={on}
                      data-i={i}
                      onMouseMove={() => setActive(i)}
                      onClick={() => run(c)}
                      className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 px-3 ${on ? "bg-night text-[#f3f6fb]" : "text-ink"}`}
                    >
                      <span className="font-medium">{c.label}</span>
                      <span className={`num truncate text-xs ${on ? "text-[#c9d9f3]" : "text-faint"}`} aria-live={c.id === "copy" ? "polite" : undefined}>
                        {c.id === "copy" && copied ? (
                          <span className={on ? "text-[#ffb3a0]" : "text-accent"}>Copied</span>
                        ) : (
                          c.hint
                        )}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </dialog>
    </>
  );
}
