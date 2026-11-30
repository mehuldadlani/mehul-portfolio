"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/lib/content";
import { About, Awards, Experience, Mail, Photos, Projects, Settings, Trash } from "./apps";
import { AppIcon, BatteryLow, Glyph, MehulMark, type AppId } from "./icons";
import { APPS, OsContext, isDesktop, type Os, type Pos } from "./os-context";
import { Terminal } from "./terminal";
import { Win } from "./window";

const DOCK: AppId[] = ["experience", "projects", "photos", "awards", "mail"];
const DOCK_TAIL: AppId[] = ["terminal", "trash"];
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

export function Desktop() {
  const [order, setOrder] = useState<AppId[]>(["about"]);
  const [min, setMin] = useState<AppId[]>([]);
  const [zoomed, setZoomed] = useState<AppId[]>([]);
  const [pos, setPos] = useState<Partial<Record<AppId, Pos>>>({});
  const [klydoNote, setKlydoNote] = useState(true);
  const [coffeeNote, setCoffeeNote] = useState(false);
  const [restart, setRestart] = useState<"ask" | "denied">("ask");
  const dialog = useRef<HTMLDialogElement>(null);
  const wantFocus = useRef<AppId | "dock" | null>(null);
  const lastClosed = useRef<AppId | null>(null);

  const visible = order.filter((id) => !min.includes(id));
  const focused = visible.length ? visible[visible.length - 1] : null;

  const open = useCallback((id: AppId) => {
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

  const os = useMemo<Os>(
    () => ({ order, min, zoomed, pos, focused, open, close, minimize, toggleZoom, focus, move }),
    [order, min, zoomed, pos, focused, open, close, minimize, toggleZoom, focus, move],
  );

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

  /* the coffee runs low a little while after boot (desktop only: no layout shift on phones) */
  useEffect(() => {
    if (!isDesktop()) return;
    const t = setTimeout(() => setCoffeeNote(true), 16_000);
    return () => clearTimeout(t);
  }, []);

  const askRestart = () => {
    setRestart("ask");
    setTimeout(() => dialog.current?.showModal(), 0);
  };

  const dockItem = (id: AppId) => {
    const isOpen = order.includes(id);
    return (
      <li key={id}>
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
          <hr />
          <button type="button" role="menuitem" onClick={() => open("settings")}>
            System Settings…
          </button>
          <a role="menuitem" href={profile.cv} target="_blank" rel="noreferrer">
            Résumé
            <Glyph name="ext" size={12} />
          </a>
          <hr />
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
          {coffeeNote && (
            <div className="note note-late" role="status">
              <span className="note-icon note-icon-battery" aria-hidden="true">
                <BatteryLow />
              </span>
              <div className="note-text">
                <p className="note-title">Low Battery: Coffee</p>
                <p>9% remaining. Mehul will keep shipping, but the commit messages get shorter.</p>
                <p className="note-actions">
                  <button type="button" className="btn btn-small btn-quiet" onClick={() => setCoffeeNote(false)}>
                    Dismiss
                  </button>
                </p>
              </div>
            </div>
          )}
        </aside>

        <nav className="dock" aria-label="Apps">
          <ul>
            {DOCK.map(dockItem)}
            <li>
              <a href={profile.cv} className="dock-item" target="_blank" rel="noreferrer" aria-label="Résumé (opens in a new tab)">
                <AppIcon id="resume" />
                <span className="dock-label">Résumé</span>
              </a>
            </li>
            {DOCK_TAIL.map(dockItem)}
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
        <Win id="trash">
          <Trash />
        </Win>
        <Win id="settings">
          <Settings />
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
    </OsContext.Provider>
  );
}
