"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { offClock, profile, receipts } from "@/lib/content";
import type { Live } from "@/lib/live";
import { About, Activity, Awards, Experience, Mail, Photos, Projects, Settings, Trash } from "./apps";
import { Bugsweeper } from "./bugsweeper";
import { AppIcon, BatteryLow, Glyph, MehulMark, type AppId } from "./icons";
import { APPS, OsContext, getPref, isDesktop, sfx, type Note, type Os, type Overlay, type Pos } from "./os-context";
import { Terminal } from "./terminal";
import { Win } from "./window";

/* Spotlight, screen saver and kernel panic: fetched on first use */
const Overlays = dynamic(() => import("./overlays"), { ssr: false });

const DOCK: AppId[] = ["experience", "projects", "photos", "awards", "mail"];
const DOCK_TAIL: AppId[] = ["terminal", "activity"];
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const IDLE_MS = 60_000;

/* Banners that drop in a while after boot. Two per visit at most. */
const COFFEE: Note = {
  id: "coffee",
  icon: "battery",
  title: "Low Battery: Coffee",
  body: "9% remaining. Mehul will keep shipping, but the commit messages get shorter.",
};
const lateNotes = (live: Live): Note[] => [
  {
    id: "shorebird",
    icon: "experience",
    title: "Shorebird: patch shipped",
    body: `Delivered over the air, no store review. One of ${receipts[1].value} production releases at Klydo.`,
    app: "experience",
    action: "Show the release train",
  },
  {
    id: "tests",
    icon: "terminal",
    title: `OpenArc: ${receipts[2].value} tests passed`,
    body: "No window was opened to produce this result.",
    app: "projects",
    action: "Open OpenArc",
  },
  {
    id: "notch",
    icon: "activity",
    title: live.notch ? `notch ${live.notch.version} is on pub.dev` : "notch is on pub.dev",
    body: "Zero dependencies were installed.",
    app: "activity",
    action: "Activity Monitor",
  },
];
const RECOVERED: Note = {
  id: "recovered",
  icon: "about",
  title: "MehulOS restarted after a problem",
  body: "A report was sent to nobody. All receipts are accounted for.",
  app: "about",
  action: "Check the receipts",
};
const HASH_ALIAS: Record<string, AppId> = { openarc: "projects", notch: "projects", applyos: "projects", work: "experience", contact: "mail", klydo: "photos" };

/* ------------------------------------------------------------------ clock */

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <span className="clock">Bangalore, IST</span>;
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return (
    <time className="clock" dateTime={now.toISOString()} title="Mehul's local time in Bangalore">
      <span className="clock-date">
        {get("weekday")} {get("day")} {get("month")}{" "}
      </span>
      {get("hour")}:{get("minute")} IST
    </time>
  );
}

/* ------------------------------------------------------------------- menu */

function Menu({
  label,
  className,
  button,
  children,
}: {
  label: string;
  className?: string;
  button: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const focusFirst = useRef(false);

  useEffect(() => {
    if (!open) return;
    if (focusFirst.current) {
      focusFirst.current = false;
      root.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    }
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      btn.current?.focus();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!open) {
      focusFirst.current = true;
      setOpen(true);
      return;
    }
    const items = [...(root.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const n = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items[n]?.focus();
  };

  return (
    <div
      ref={root}
      className={`menu ${className ?? ""}`}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button ref={btn} type="button" className="menu-btn" aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        {button}
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className="menu-pop"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("[role=menuitem]")) {
              setOpen(false);
              btn.current?.focus();
            }
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- desktop */

export function Desktop({ live }: { live: Live }) {
  const [order, setOrder] = useState<AppId[]>(["about"]);
  const [min, setMin] = useState<AppId[]>([]);
  const [zoomed, setZoomed] = useState<AppId[]>([]);
  const [pos, setPos] = useState<Partial<Record<AppId, Pos>>>({});
  const [klydoNote, setKlydoNote] = useState(true);
  const [notes, setNotes] = useState<Note[]>([]);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [restart, setRestart] = useState<"ask" | "denied">("ask");
  const dialog = useRef<HTMLDialogElement>(null);
  const wantFocus = useRef<AppId | "dock" | null>(null);
  const lastClosed = useRef<AppId | null>(null);

  const visible = order.filter((id) => !min.includes(id));
  const focused = visible.length ? visible[visible.length - 1] : null;

  const open = useCallback((id: AppId) => {
    // on phones Bugsweeper is a widget at the end of the home screen, not a sheet
    if (id === "bugsweeper" && !isDesktop()) {
      setOrder((o) => o.filter((x) => x === "about"));
      setTimeout(() => {
        const el = document.getElementById(id);
        el?.focus({ preventScroll: true });
        el?.scrollIntoView({ block: "start" });
      }, 60);
      return;
    }
    setMin((m) => m.filter((x) => x !== id));
    // phones show one sheet at a time over the home screen
    setOrder((o) => {
      if (isDesktop()) return [...o.filter((x) => x !== id), id];
      const home = o.filter((x) => x === "about");
      return id === "about" ? ["about"] : [...home, id];
    });
    wantFocus.current = id;
    if (id === "about" && !isDesktop()) window.scrollTo({ top: 0 });
    if (id !== "about") history.replaceState(null, "", `#${id}`);
  }, []);

  const dismiss = useCallback((id: AppId) => {
    lastClosed.current = id;
    wantFocus.current = "dock";
    if (location.hash === `#${id}`) history.replaceState(null, "", location.pathname + location.search);
  }, []);

  const close = useCallback(
    (id: AppId) => {
      setOrder((o) => o.filter((x) => x !== id));
      setMin((m) => m.filter((x) => x !== id));
      setZoomed((z) => z.filter((x) => x !== id));
      dismiss(id);
    },
    [dismiss],
  );

  const minimize = useCallback(
    (id: AppId) => {
      setMin((m) => (m.includes(id) ? m : [...m, id]));
      dismiss(id);
    },
    [dismiss],
  );

  const toggleZoom = useCallback((id: AppId) => setZoomed((z) => (z.includes(id) ? z.filter((x) => x !== id) : [...z, id])), []);
  const focus = useCallback((id: AppId) => setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id])), []);
  const move = useCallback((id: AppId, p: Pos) => setPos((s) => ({ ...s, [id]: p })), []);

  const notify = useCallback((n: Note) => {
    setNotes((all) => (all.some((x) => x.id === n.id) ? all : [...all, n]));
    sfx("note");
  }, []);

  const os = useMemo<Os>(
    () => ({ live, overlay, setOverlay, notify, order, min, zoomed, pos, focused, open, close, minimize, toggleZoom, focus, move }),
    [live, overlay, notify, order, min, zoomed, pos, focused, open, close, minimize, toggleZoom, focus, move],
  );

  const closeOverlay = useCallback(() => {
    if (overlay === "panic") notify(RECOVERED);
    setOverlay(null);
  }, [overlay, notify]);

  /* move keyboard focus with the window manager */
  useEffect(() => {
    const want = wantFocus.current;
    if (!want) return;
    wantFocus.current = null;
    if (want === "dock") {
      const id = lastClosed.current;
      const back = document.querySelector<HTMLElement>(`[data-dock="${id}"]`) ?? document.querySelector<HTMLElement>(".menu-m .menu-btn");
      back?.focus({ preventScroll: true });
      return;
    }
    const el = document.getElementById(want);
    const auto = isDesktop() ? el?.querySelector<HTMLElement>("[data-autofocus]") : null;
    (auto ?? el)?.focus({ preventScroll: true });
    el?.querySelector(".win-body")?.scrollTo({ top: 0 });
  }, [order, min]);

  /* deep links: /#projects opens the Projects window */
  useEffect(() => {
    const h = decodeURIComponent(location.hash.slice(1));
    const id = (h in APPS ? h : HASH_ALIAS[h]) as AppId | undefined;
    if (id && id !== "about") open(id);
  }, [open]);

  /* Esc closes the front window (menus and dialogs handle their own Esc) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("dialog[open], [role=menu]")) return;
      // on phones About is the home-screen widget, not a closable window
      if (focused && (focused !== "about" || isDesktop())) close(focused);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focused, close]);

  /* lock page scroll behind a phone sheet */
  const sheet = visible.some((id) => id !== "about");
  useEffect(() => {
    const d = document.documentElement.dataset;
    if (sheet) d.sheet = "";
    else delete d.sheet;
  }, [sheet]);

  /* two banners a while after boot (desktop only: no layout shift on phones) */
  useEffect(() => {
    if (!isDesktop()) return;
    const pool = lateNotes(live);
    const second = pool[Math.floor(Math.random() * pool.length)];
    const a = setTimeout(() => notify(COFFEE), 16_000);
    const b = setTimeout(() => notify(second), 48_000);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [live, notify]);

  /* Keyboard shortcuts: Cmd/Ctrl+K (or +Space) for Spotlight, and one cheat code */
  useEffect(() => {
    let seq = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === "k" || e.code === "Space")) {
        e.preventDefault();
        setOverlay((o) => (o === "spotlight" ? null : (o ?? "spotlight")));
        return;
      }
      if ((e.target as HTMLElement).closest?.("input, textarea, dialog")) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seq = key === KONAMI[seq] ? seq + 1 : key === KONAMI[0] ? 1 : 0;
      if (seq === KONAMI.length) {
        seq = 0;
        setOverlay("panic");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* screen saver after a minute of nothing (mouse-and-keyboard desktops only;
     never under reduced motion, never over a dialog, off in System Settings) */
  useEffect(() => {
    if (overlay) return;
    if (!isDesktop() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = Date.now();
    const mark = () => {
      last = Date.now();
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "visibilitychange"] as const;
    events.forEach((e) => document.addEventListener(e, mark, { passive: true, capture: true }));
    const t = setInterval(() => {
      if (Date.now() - last < IDLE_MS || document.visibilityState !== "visible") return;
      if (getPref("saver", "on") === "off" || document.querySelector("dialog[open]")) return;
      setOverlay("saver");
    }, 5000);
    return () => {
      clearInterval(t);
      events.forEach((e) => document.removeEventListener(e, mark, { capture: true }));
    };
  }, [overlay]);

  const askRestart = () => {
    setRestart("ask");
    setTimeout(() => dialog.current?.showModal(), 0);
  };

  const playing = live.nowPlaying
    ? { ...live.nowPlaying, label: live.nowPlaying.live ? "Now playing" : "Last played" }
    : offClock.onRepeat[0]
      ? { ...offClock.onRepeat[0], url: null, label: "On repeat" }
      : null;

  const dockItem = (id: AppId, className?: string) => {
    const isOpen = order.includes(id);
    return (
      <li key={id} className={className}>
        <a
          href={`#${id}`}
          className="dock-item"
          data-dock={id}
          data-running={isOpen ? "" : undefined}
          aria-label={isOpen ? `${APPS[id].label} (open)` : undefined}
          onClick={(e) => {
            e.preventDefault();
            open(id);
          }}
        >
          <AppIcon id={id} />
          <span className="dock-label">{APPS[id].label}</span>
        </a>
      </li>
    );
  };

  return (
    <OsContext.Provider value={os}>
      <div className="wallpaper" aria-hidden="true" />

      <header className="menubar">
        <Menu label="MehulOS menu" className="menu-m" button={<MehulMark />}>
          <button type="button" role="menuitem" onClick={() => open("about")}>
            About This Mehul
          </button>
          <button type="button" role="menuitem" onClick={() => open("activity")}>
            Activity Monitor
          </button>
          <hr />
          <button type="button" role="menuitem" onClick={() => setOverlay("spotlight")}>
            Search…
            <kbd>⌘K</kbd>
          </button>
          <button type="button" role="menuitem" onClick={() => open("settings")}>
            System Settings…
          </button>
          <a role="menuitem" href={profile.cv} target="_blank" rel="noreferrer">
            Résumé
            <Glyph name="ext" size={12} />
          </a>
          <hr />
          <button type="button" role="menuitem" onClick={() => setOverlay("saver")}>
            Start Screen Saver
          </button>
          <button type="button" role="menuitem" onClick={askRestart}>
            Restart Career…
          </button>
        </Menu>
        <p className="menubar-app" aria-live="off">
          <span className="menubar-os">MehulOS 26</span>
          {focused && <span className="menubar-focused">{APPS[focused].label}</span>}
        </p>
        <div className="menubar-right">
          <Menu
            label={`Status: ${profile.status}`}
            className="menu-right menu-status"
            button={
              <>
                <span className="status-dot" aria-hidden="true" />
                {profile.status}
              </>
            }
          >
            <p className="menu-head">{profile.status}</p>
            <p className="menu-note">
              {live.push ? `Last public push: ${live.push.repo}, ${live.push.at}.` : "GitHub didn't pick up just now."}
              {live.notch ? ` notch ${live.notch.version} is on pub.dev.` : ""}
            </p>
            <hr />
            <button type="button" role="menuitem" onClick={() => open("activity")}>
              Open Activity Monitor
            </button>
          </Menu>
          {playing && (
            <Menu
              label={`${playing.label}: ${playing.track} by ${playing.artist}`}
              className="menu-right menu-playing"
              button={
                <>
                  <Glyph name="note" />
                  <span className="playing-track">{playing.track}</span>
                </>
              }
            >
              <p className="menu-head">{playing.label}</p>
              <p className="menu-note">
                {playing.track}, {playing.artist}
              </p>
              <hr />
              {playing.url && (
                <a role="menuitem" href={playing.url} target="_blank" rel="noreferrer">
                  Open on Last.fm
                  <Glyph name="ext" size={12} />
                </a>
              )}
              <button type="button" role="menuitem" onClick={() => open("activity")}>
                Open Activity Monitor
              </button>
            </Menu>
          )}
          <button type="button" className="menu-btn menu-search" aria-label="Search" aria-keyshortcuts="Meta+K Control+K" title="Search (⌘K)" onClick={() => setOverlay("spotlight")}>
            <Glyph name="search" />
          </button>
          <Menu
            label="Battery: coffee is low"
            className="menu-right"
            button={
              <>
                <BatteryLow />
                <span className="battery-pct">9%</span>
              </>
            }
          >
            <p className="menu-head">Coffee: 9%</p>
            <p className="menu-note">Power source: filter coffee. Time remaining: one stand-up.</p>
            <hr />
            <button type="button" role="menuitem" onClick={() => open("mail")}>
              Send coffee (opens Mail)
            </button>
          </Menu>
          <Clock />
        </div>
      </header>

      <main id="main" className="desk">
        <Win id="about" heading={false}>
          <About />
        </Win>

        <aside className="notes" aria-label="Notifications">
          {klydoNote && (
            <div className="note note-in">
              <span className="note-icon" aria-hidden="true">
                <AppIcon id="photos" />
              </span>
              <div className="note-text">
                <p className="note-title">Klydo has quit unexpectedly (July 2026).</p>
                <p>100K+ installs and 50+ releases were saved. Reopen the case study?</p>
                <p className="note-actions">
                  <a href="https://klydo.mehuldadlani.dev" target="_blank" rel="noreferrer" className="btn btn-small">
                    Reopen
                    <Glyph name="ext" size={12} />
                  </a>
                  <button type="button" className="btn btn-small btn-quiet" onClick={() => setKlydoNote(false)}>
                    Ignore
                  </button>
                </p>
              </div>
            </div>
          )}
          {notes.map((n) => (
            <div key={n.id} className="note note-late" role="status">
              <span className={`note-icon ${n.icon === "battery" ? "note-icon-battery" : ""}`} aria-hidden="true">
                {n.icon === "battery" ? <BatteryLow /> : <AppIcon id={n.icon} />}
              </span>
              <div className="note-text">
                <p className="note-title">{n.title}</p>
                <p>{n.body}</p>
                <p className="note-actions">
                  {n.app && (
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => {
                        open(n.app!);
                        setNotes((all) => all.filter((x) => x.id !== n.id));
                      }}
                    >
                      {n.action}
                    </button>
                  )}
                  <button type="button" className="btn btn-small btn-quiet" onClick={() => setNotes((all) => all.filter((x) => x.id !== n.id))}>
                    Dismiss
                  </button>
                </p>
              </div>
            </div>
          ))}
        </aside>

        <nav className="dock" aria-label="Apps">
          <ul>
            {DOCK.map((id) => dockItem(id))}
            <li>
              <a href={profile.cv} className="dock-item" target="_blank" rel="noreferrer" aria-label="Résumé (opens in a new tab)">
                <AppIcon id="resume" />
                <span className="dock-label">Résumé</span>
              </a>
            </li>
            {DOCK_TAIL.map((id) => dockItem(id))}
            {dockItem("bugsweeper", "dock-bugs")}
            {dockItem("settings", "dock-phone")}
            <li className="dock-phone">
              <button type="button" className="dock-item" onClick={() => setOverlay("spotlight")}>
                <AppIcon id="search" />
                <span className="dock-label">Search</span>
              </button>
            </li>
            {dockItem("trash", "dock-trash")}
          </ul>
        </nav>

        <Win id="experience">
          <Experience />
        </Win>
        <Win id="projects">
          <Projects />
        </Win>
        <Win id="photos">
          <Photos />
        </Win>
        <Win id="awards">
          <Awards />
        </Win>
        <Win id="mail">
          <Mail />
        </Win>
        <Win id="terminal">
          <Terminal />
        </Win>
        <Win id="activity">
          <Activity />
        </Win>
        <Win id="trash">
          <Trash />
        </Win>
        <Win id="settings">
          <Settings />
        </Win>
        {/* last on the page: the footer of the stacked document and the phone home screen */}
        <Win id="bugsweeper">
          <Bugsweeper />
        </Win>
      </main>

      <dialog ref={dialog} className="alert" aria-labelledby="restart-title" onClose={() => setRestart("ask")}>
        <span className="alert-icon" aria-hidden="true">
          <AppIcon id="about" />
        </span>
        {restart === "ask" ? (
          <>
            <h2 id="restart-title">Are you sure you want to restart your career?</h2>
            <p>You&rsquo;ll lose 100K+ installs. Unsaved releases will be shipped anyway.</p>
            <form method="dialog" className="alert-actions">
              <button type="submit" className="btn btn-primary" autoFocus>
                Cancel
              </button>
              <button type="button" className="btn" onClick={() => setRestart("denied")}>
                Restart
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id="restart-title">Restart failed.</h2>
            <p>&ldquo;Shipping&rdquo; is still running and can&rsquo;t be interrupted. Career continues as scheduled.</p>
            <form method="dialog" className="alert-actions">
              <button type="submit" className="btn btn-primary" autoFocus>
                Fair enough
              </button>
            </form>
          </>
        )}
      </dialog>

      {overlay && <Overlays kind={overlay} onClose={closeOverlay} />}
    </OsContext.Provider>
  );
}
