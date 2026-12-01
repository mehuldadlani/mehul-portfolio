"use client";

/* The arcade layer: everything here is optional garnish on top of a
   fully server-rendered page. Secrets, toasts, SFX, CRT and the
   "Just the facts" view switch. */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SECRETS, store, type SecretId } from "@/lib/arcade-store";
import { sfx } from "@/lib/sfx";
import { Sprite, TROPHY, trophyPal, LOCK, LOCK_PAL } from "./sprite";

const useArcade = () => useSyncExternalStore(store.subscribe, store.get, store.server);

function unlock(id: SecretId) {
  if (store.unlock(id)) sfx("unlock");
}

function setRootFlag(name: "view" | "crt", value: string | null) {
  const el = document.documentElement;
  if (value === null) delete el.dataset[name];
  else el.dataset[name] = value;
  try {
    if (value === null) localStorage.removeItem(`md26.${name}`);
    else localStorage.setItem(`md26.${name}`, value);
  } catch {}
}

function useRootFlag(name: "view" | "crt") {
  const [v, setV] = useState<string | null>(null);
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setV(el.dataset[name] ?? null);
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: [`data-${name}`] });
    return () => mo.disconnect();
  }, [name]);
  return v;
}

export function setFacts(on: boolean) {
  const go = () => setRootFlag("view", on ? "facts" : null);
  const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (d.startViewTransition && !reduce) d.startViewTransition(go);
  else go();
  if (location.hash === "#facts" && !on) history.replaceState(null, "", location.pathname);
  window.scrollTo({ top: 0 });
  sfx(on ? "move" : "on");
}

/* ---------------- header: facts toggle + secrets counter ---------------- */

export function FactsToggle() {
  const on = useRootFlag("view") === "facts";
  return (
    <button
      type="button"
      className="facts-toggle"
      aria-pressed={on}
      onClick={() => setFacts(!on)}
    >
      <span className="switch" aria-hidden="true">
        <span />
      </span>
      Just the facts
    </button>
  );
}

export function SecretsCounter() {
  const { unlocked } = useArcade();
  const n = Object.keys(unlocked).length;
  return (
    <a href="#secrets" className="secrets-counter" aria-label={`Secret achievements: ${n} of ${SECRETS.length} unlocked`}>
      <Sprite map={TROPHY} palette={trophyPal(n ? "gold" : "silver")} px={2} />
      <span className="tnum">
        {n}/{SECRETS.length}
      </span>
    </a>
  );
}

export function BackToGame() {
  return (
    <button type="button" className="cta" onClick={() => setFacts(false)}>
      Back to the game
    </button>
  );
}

/* ---------------- device buttons: SND + CRT ---------------- */

export function DeviceToggles() {
  const { sound } = useArcade();
  const crt = useRootFlag("crt") === "on";
  return (
    <div className="device-toggles">
      <button
        type="button"
        className="pill-btn"
        aria-pressed={sound}
        onClick={() => {
          store.setSound(!sound);
          if (!sound) sfx("on", true);
        }}
      >
        <span className="pill" aria-hidden="true" />
        Sound {sound ? "on" : "off"}
      </button>
      <button
        type="button"
        className="pill-btn"
        aria-pressed={crt}
        onClick={() => {
          setRootFlag("crt", crt ? null : "on");
          sfx("move");
        }}
      >
        <span className="pill" aria-hidden="true" />
        CRT {crt ? "on" : "off"}
      </button>
    </div>
  );
}

/* ---------------- secret achievement slots ---------------- */

export function SecretSlots() {
  const { unlocked } = useArcade();
  const n = Object.keys(unlocked).length;
  return (
    <div className="secrets">
      <div className="secrets-head">
        <h3 id="secrets">Secret achievements</h3>
        <p className="tnum">
          {n} of {SECRETS.length} found
          {n > 0 && (
            <button type="button" className="text-btn" onClick={() => store.reset()}>
              Reset save
            </button>
          )}
        </p>
      </div>
      <ul className="secret-list">
        {SECRETS.map((s) => {
          const got = !!unlocked[s.id];
          return (
            <li key={s.id} className="secret" data-got={got || undefined}>
              {got ? <Sprite map={TROPHY} palette={trophyPal("gold")} px={3} /> : <Sprite map={LOCK} palette={LOCK_PAL} px={4} />}
              <div>
                <p className="secret-title">{got ? s.title : "Locked"}</p>
                <p className="secret-desc">{got ? s.desc : `Hint: ${s.hint}`}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- runtime: listeners + toast ---------------- */

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

export function Runtime() {
  const { toast } = useArcade();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      pos = k === KONAMI[pos] ? pos + 1 : k === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) {
        pos = 0;
        unlock("konami");
      }
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a");
      if (!a) return;
      if (a.href.startsWith("https://cv.mehuldadlani.dev")) unlock("diligence");
      if (a.pathname !== location.pathname || !a.hash) return;
      if (a.hash === "#facts") {
        e.preventDefault();
        setFacts(true);
      } else if (a.hash !== "#main" && document.documentElement.dataset.view === "facts") {
        // a game-section link while the plain view is showing: leave it first
        e.preventDefault();
        setRootFlag("view", null);
        document.querySelector(a.hash)?.scrollIntoView();
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);

    const end = document.getElementById("the-end");
    const contact = document.getElementById("contact");
    const direct = location.hash === "#contact";
    const io = new IntersectionObserver(
      (entries) => {
        for (const x of entries) {
          if (!x.isIntersecting) continue;
          // only counts if the visitor actually travelled down the page
          if (x.target === end && window.scrollY > 1200) unlock("thorough");
          // performance.now() counts from navigation start
          if (x.target === contact && !direct && performance.now() < 10_000) unlock("speedrun");
        }
      },
      { threshold: 0.5 }
    );
    if (end) io.observe(end);
    if (contact) io.observe(contact);

    try {
      const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
      if (hour % 24 < 5) window.setTimeout(() => unlock("nightowl"), 2500);
    } catch {}
    if (location.hash === "#facts") setRootFlag("view", "facts");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => store.dismissToast(), 5000);
    return () => window.clearTimeout(timer.current);
  }, [toast]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <Sprite map={TROPHY} palette={trophyPal("gold")} px={3} />
          <div>
            <p className="toast-kicker">Secret achievement unlocked</p>
            <p className="toast-title">{toast.title}</p>
            <p className="toast-desc">{toast.desc}</p>
          </div>
          <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => store.dismissToast()}>
            <svg viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM4 4h1v1H4zM5 5h1v1H5zM6 6h1v1H6zM6 0h1v1H6zM5 1h1v1H5zM4 2h1v1H4zM2 4h1v1H2zM1 5h1v1H1zM0 6h1v1H0z" fill="currentColor" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

export { unlock };
