"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Command } from "@/lib/commands";
import type { Slip } from "@/components/receipt";
import { OPEN_PALETTE, OPEN_RECEIPT, TOAST, copyText } from "@/lib/bus";
import { sound } from "@/lib/sound";
import { theme } from "@/lib/theme";
import { ArrowUpRight, Check, Search } from "@/components/icons";

/* Behind a click or a key: neither is downloaded with the page. */
const Receipt = dynamic(() => import("@/components/receipt"), { ssr: false });
const ServiceMode = dynamic(() => import("@/components/service-mode"), { ssr: false });

const LOGO = "[data-qa='logo']";

const GROUPS: Command["group"][] = ["Go to", "Actions", "Projects", "Elsewhere"];

function typingTarget(el: EventTarget | null) {
  return (
    el instanceof HTMLElement &&
    (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
  );
}

/* One client island for everything global: the command palette,
   single-key shortcuts, the toast and the click sound. */
export function Console({
  commands,
  email,
  slip,
}: {
  commands: Command[];
  email: string;
  slip: Slip;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [toastOn, setToastOn] = useState(false);
  const [receipt, setReceipt] = useState(0); // print count; 0 = never opened, chunk not loaded
  const [service, setService] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const soundOn = useSyncExternalStore(sound.subscribe, sound.getSnapshot, sound.getServerSnapshot);
  const uid = useId();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.hint ?? ""} ${c.group}`.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const index = Math.min(active, Math.max(results.length - 1, 0));

  const show = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    setQuery("");
    setActive(0);
    setCopied(false);
    d.showModal();
  };
  const hide = () => dialog.current?.close();

  const flash = (text: string) => {
    setMessage(text);
    setToastOn(true);
  };

  useEffect(() => {
    if (!toastOn) return;
    const t = window.setTimeout(() => setToastOn(false), 2600);
    return () => window.clearTimeout(t);
  }, [toastOn, message]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-service", service);
  }, [service]);

  const print = () => {
    opener.current = document.activeElement as HTMLElement | null;
    setReceipt((n) => n + 1);
  };

  const run = async (c: Command, fromPalette: boolean) => {
    if (c.action === "receipt") {
      if (fromPalette) hide();
      print();
      return;
    }
    if (c.action === "service") {
      if (fromPalette) hide();
      setService((s) => !s);
      return;
    }
    if (c.action === "copy-email") {
      const ok = await copyText(email);
      if (ok) sound.play("ok");
      if (fromPalette) {
        setCopied(ok);
        if (ok) window.setTimeout(() => setCopied(false), 1600);
        else flash(email);
      } else {
        flash(ok ? "COPIED. NO PRESSURE." : email);
      }
      return;
    }
    if (c.action === "sound") {
      sound.toggle();
      if (!fromPalette)
        flash(
          sound.getSnapshot()
            ? "SOUND ON. APOLOGIES TO YOUR OPEN OFFICE."
            : "SOUND OFF. AS YOU WERE."
        );
      return;
    }
    if (c.action === "invert") {
      if (fromPalette) hide();
      sound.play("ok");
      theme.toggle();
      flash("INVERTED. SAME FACTS.");
      return;
    }
    if (!c.href) return;
    if (fromPalette) hide();
    if (c.external) {
      window.open(c.href, "_blank", "noopener,noreferrer");
      return;
    }
    // Go through a real anchor click so smooth scrolling handles it.
    const a = document.createElement("a");
    a.href = c.href;
    a.hidden = true;
    document.body.append(a);
    a.click();
    a.remove();
  };

  // Keyboard shortcuts, plus events from the header chip and copy buttons.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) hide();
        else show();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (document.querySelector("dialog[open]") || typingTarget(e.target)) return;
      if (e.key === "Escape") {
        setService(false);
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        show();
        return;
      }
      const hit = commands.find((c) => c.shortcut === e.key.toLowerCase());
      if (hit) {
        e.preventDefault();
        void run(hit, false);
      }
    };
    const onOpen = () => show();
    const onReceipt = () => print();

    // Service mode on touch: press and hold the header mark. A tap still goes to the top.
    let hold = 0;
    let held = false;
    let touch = false;
    const onRelease = () => window.clearTimeout(hold);
    const onClick = (e: MouseEvent) => {
      if (held && (e.target as Element).closest?.(LOGO)) {
        e.preventDefault();
        e.stopPropagation();
      }
      held = false;
    };
    const onMenu = (e: MouseEvent) => {
      if (touch && (e.target as Element).closest?.(LOGO)) e.preventDefault();
    };
    const onToast = (e: Event) => flash((e as CustomEvent<string>).detail);
    const onPress = (e: PointerEvent) => {
      const t = (e.target as Element).closest?.("a, button, [role='option']");
      if (t && !t.closest("[data-sfx='off']")) sound.play("tick");
      touch = e.pointerType === "touch";
      if (t?.matches(LOGO)) {
        held = false;
        window.clearTimeout(hold);
        hold = window.setTimeout(() => {
          held = true;
          setService((s) => !s);
        }, 800);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE, onOpen);
    window.addEventListener(TOAST, onToast);
    window.addEventListener(OPEN_RECEIPT, onReceipt);
    window.addEventListener("click", onClick, true);
    window.addEventListener("contextmenu", onMenu);
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("pointerup", onRelease);
    document.addEventListener("pointercancel", onRelease);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE, onOpen);
      window.removeEventListener(TOAST, onToast);
      window.removeEventListener(OPEN_RECEIPT, onReceipt);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("contextmenu", onMenu);
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("pointerup", onRelease);
      document.removeEventListener("pointercancel", onRelease);
      window.clearTimeout(hold);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commands, email]);

  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>("[aria-selected='true']")
      ?.scrollIntoView({ block: "nearest" });
  }, [index, results]);

  const optionId = (i: number) => `${uid}-opt-${i}`;

  return (
    <>
      <dialog
        ref={dialog}
        className="palette theme-device"
        data-lenis-prevent
        aria-label="Command palette"
        onClick={(e) => {
          if (e.target === dialog.current) hide();
        }}
      >
        <>
            <div className="flex items-center gap-3 border-b border-white/10 px-4">
              <Search className="flex-none text-[#a9a8a1]" />
              <input
                type="text"
                role="combobox"
                autoFocus
                aria-expanded="true"
                aria-controls={`${uid}-list`}
                aria-activedescendant={results.length ? optionId(index) : undefined}
                aria-label="Search commands"
                placeholder="Search sections and actions"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((index + 1) % Math.max(results.length, 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((index - 1 + results.length) % Math.max(results.length, 1));
                  } else if (e.key === "Enter" && results[index]) {
                    e.preventDefault();
                    void run(results[index], true);
                  }
                }}
                className="h-14 min-w-0 flex-1 bg-transparent text-base text-[#f2f1ec] caret-signal outline-none placeholder:text-[#8b8a84]"
              />
              <span className="kbd">esc</span>
            </div>

            <ul
              ref={list}
              id={`${uid}-list`}
              role="listbox"
              aria-label="Commands"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
            >
              {results.length === 0 && (
                <li role="presentation" className="px-3 py-8 text-center text-[#a9a8a1]">
                  Nothing matches “{query}”. The dial can&rsquo;t help with that either. Try “work”
                  or “email”.
                </li>
              )}
              {GROUPS.map((group) => {
                const items = results.filter((c) => c.group === group);
                if (!items.length) return null;
                return (
                  <li key={group} role="presentation">
                    <div className="px-3 pb-1 pt-3 text-[0.8125rem] font-semibold text-[#8b8a84]">
                      {group}
                    </div>
                    <ul role="group" aria-label={group}>
                      {items.map((c) => {
                        const i = results.indexOf(c);
                        const done = c.action === "copy-email" && copied;
                        const state =
                          c.action === "sound" ? (soundOn ? "on" : "off") : undefined;
                        return (
                          <li
                            key={c.id}
                            id={optionId(i)}
                            role="option"
                            aria-selected={i === index}
                            onPointerMove={() => i !== index && setActive(i)}
                            onClick={() => void run(c, true)}
                            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2"
                          >
                            <span className="opt-mark h-4 w-[3px] flex-none rounded-full bg-transparent" />
                            <span className="whitespace-nowrap font-medium">{c.label}</span>
                            {done ? (
                              <span className="inline-flex items-center gap-1 text-signal">
                                <Check width={16} height={16} /> Copied
                              </span>
                            ) : (
                              <span className="min-w-0 truncate text-[0.9375rem] text-[#a9a8a1]">
                                {state ?? c.hint}
                              </span>
                            )}
                            <span className="ml-auto flex flex-none items-center gap-2 text-[#8b8a84]">
                              {c.external && <ArrowUpRight width={16} height={16} />}
                              {c.shortcut && <span className="kbd hidden uppercase sm:inline-flex">{c.shortcut}</span>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-4 border-t border-white/10 px-4 py-2.5 text-[0.8125rem] text-[#a9a8a1]">
              <span className="flex items-center gap-1.5">
                <span className="kbd">↑</span>
                <span className="kbd">↓</span> move
              </span>
              <span className="flex items-center gap-1.5">
                <span className="kbd">↵</span> run
              </span>
              <span className="ml-auto hidden sm:inline">
                Letter keys work without opening this
              </span>
            </div>
        </>
      </dialog>

      <div
        role="status"
        aria-live="polite"
        data-show={toastOn}
        className="toast theme-device pointer-events-none fixed inset-x-4 bottom-5 z-[70] flex justify-center"
      >
        <div className="dot max-w-full rounded-lg text-center leading-snug border border-white/15 bg-lcd px-4 py-2.5 text-base uppercase text-signal shadow-[0_16px_40px_-12px_rgb(0_0_0/0.7)]">
          {message}
        </div>
      </div>

      {receipt > 0 && <Receipt slip={slip} signal={receipt} opener={opener} />}
      {service && <ServiceMode onExit={() => setService(false)} />}
    </>
  );
}
