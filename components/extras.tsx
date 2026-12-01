"use client";

/* Round-three garnish: the working d-pad, the Ship It launcher, the
   cartridge bay, the OpenArc boss fight, the coin slot and the clock.
   All of it enhances server-rendered HTML that already reads without it. */

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { store } from "@/lib/arcade-store";
import { sfx } from "@/lib/sfx";
import { Sprite, SKULL, SKULL_PAL } from "./sprite";

const useArcade = () => useSyncExternalStore(store.subscribe, store.get, store.server);
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- d-pad ---------------- */

const STOPS = ["top", "work", "projects", "awards", "now", "contact"];

// a quick second press continues from where the first one is still scrolling to
let aim = { i: 0, at: 0 };

function jump(delta: number) {
  const els = STOPS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
  const y = window.scrollY + 120;
  let cur = 0;
  els.forEach((el, i) => {
    if (el.getBoundingClientRect().top + window.scrollY <= y) cur = i;
  });
  if (performance.now() - aim.at < 1200) cur = aim.i;
  const i = Math.min(els.length - 1, Math.max(0, cur + delta));
  aim = { i, at: performance.now() };
  if (i === 0) window.scrollTo({ top: 0 });
  else els[i]?.scrollIntoView({ block: "start" });
}

const PAD = [
  { dir: "up", nav: "Previous section", game: "Previous section" },
  { dir: "left", nav: "Previous level on the world map", game: "Move left" },
  { dir: "right", nav: "Next level on the world map", game: "Move right" },
  { dir: "down", nav: "Next section", game: "Next section" },
] as const;

export function DPad() {
  const { playing } = useArcade();
  const press = (dir: string) => {
    // the mini-game gets first refusal; it cancels the event when it uses it
    const handled = !window.dispatchEvent(new CustomEvent("md26:pad", { detail: dir, cancelable: true }));
    if (handled) return;
    sfx("move");
    if (dir === "up") jump(-1);
    else if (dir === "down") jump(1);
    else window.dispatchEvent(new CustomEvent("md26:level", { detail: dir === "left" ? -1 : 1 }));
  };
  return (
    <div className="dpad" role="group" aria-label="D-pad">
      {PAD.map((b) => (
        <button key={b.dir} type="button" className="dpad-btn" data-dir={b.dir} aria-label={playing ? b.game : b.nav} onClick={() => press(b.dir)}>
          <svg viewBox="0 0 7 4" width="14" height="8" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M3 0h1v1h1v1h1v1h1v1H0V3h1V2h1V1h1z" fill="currentColor" />
          </svg>
        </button>
      ))}
      <span className="dpad-hub" aria-hidden="true" />
    </div>
  );
}

/* ---------------- Ship It launcher ---------------- */

const ShipIt = dynamic(() => import("./ship-it"), {
  ssr: false,
  loading: () => (
    <div className="shipit shipit-loading" role="status">
      Loading cartridge…
    </div>
  ),
});

export function PlayButton({ shipped }: { shipped: string }) {
  const [on, setOn] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const btn = useRef<HTMLButtonElement>(null);

  const was = useRef(false);
  const quit = useCallback(() => setOn(false), []);

  useEffect(() => {
    const screen = btn.current?.closest<HTMLElement>(".screen") ?? null;
    setHost(screen);
    const boot = screen?.querySelector<HTMLElement>(".boot");
    if (!boot) return;
    boot.toggleAttribute("inert", on);
    boot.style.visibility = on ? "hidden" : "";
    store.setPlaying(on);
    // hand focus back once the title screen is visible again
    if (was.current && !on) btn.current?.focus({ preventScroll: true });
    was.current = on;
    return () => store.setPlaying(false);
  }, [on]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="play-btn"
        onClick={() => {
          setOn(true);
          sfx("open");
        }}
      >
        Play Ship It
      </button>
      {on && host && createPortal(<ShipIt onQuit={quit} shipped={shipped} />, host)}
    </>
  );
}

/* ---------------- Credits Breaker launcher (footer) ---------------- */

type BreakerGame = React.ComponentType<{ onQuit: () => void; children: React.ReactNode }>;

/* At rest this is a static cream panel around the server-rendered stack
   list. The game module is fetched on the first press of Start. */
export function Breaker({ children }: { children: React.ReactNode }) {
  const [Game, setGame] = useState<BreakerGame | null>(null);
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const was = useRef(false);
  const { brk } = useArcade();
  const quit = useCallback(() => setOn(false), []);

  useEffect(() => {
    if (was.current && !on) btn.current?.focus({ preventScroll: true });
    was.current = on;
  }, [on]);

  if (on && Game) return <Game onQuit={quit}>{children}</Game>;

  return (
    <div className="brk" role="group" aria-label="Credits Breaker mini-game" aria-describedby="brk-help">
      <p className="shipit-hud brk-hud">
        <span>Credits Breaker</span>
        {brk > 0 && (
          <span>
            Best <b className="tnum">{brk}</b>
          </span>
        )}
      </p>
      <div className="brk-field">{children}</div>
      <p className="shipit-foot brk-foot">
        <span id="brk-help" className="shipit-help">
          Bonus stage: break every credit in 90 seconds. <kbd>←</kbd> <kbd>→</kbd> or drag to move, Space or tap to
          launch.
        </span>
        <button
          ref={btn}
          type="button"
          className="lcd-btn"
          aria-busy={busy || undefined}
          onClick={() => {
            sfx("open");
            setOn(true);
            if (Game || busy) return;
            setBusy(true);
            import("./breaker")
              .then((m) => setGame(() => m.default))
              .catch(() => setOn(false))
              .finally(() => setBusy(false));
          }}
        >
          {busy ? "Loading…" : "Start"}
        </button>
      </p>
    </div>
  );
}

/* ---------------- cartridge bay ---------------- */

export type Cart = { id: string; name: string; kind: string; tone: "gold" | "mint" | "hot" };

export function CartridgeBay({ carts, children }: { carts: Cart[]; children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(carts[0].id);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const seen = useRef(new Set([carts[0].id]));

  const load = useCallback(
    (id: string, quiet = false) => {
      setLoaded(id);
      seen.current.add(id);
      if (!quiet) sfx("open");
      if (seen.current.size === carts.length && store.unlock("carts")) sfx("unlock");
    },
    [carts.length]
  );

  // #openarc / #notch / #applyos links (and direct loads) insert that cartridge
  useEffect(() => {
    const ids = carts.map((c) => c.id);
    const fromHash = () => {
      const id = location.hash.slice(1);
      if (!ids.includes(id)) return;
      load(id, true);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a");
      if (a && a.pathname === location.pathname && ids.includes(a.hash.slice(1))) load(a.hash.slice(1), true);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      document.removeEventListener("click", onClick);
    };
  }, [carts, load]);

  const onKey = (e: React.KeyboardEvent) => {
    const i = carts.findIndex((c) => c.id === (document.activeElement as HTMLElement)?.dataset.cart);
    if (i < 0) return;
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + carts.length) % carts.length;
    btns.current[n]?.focus();
    load(carts[n].id);
  };

  return (
    <div className="bay" data-loaded={loaded}>
      <div className="carts">
        <ul className="cart-rack" onKeyDown={onKey}>
          {carts.map((c, i) => (
            <li key={c.id}>
              <button
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                className="cart"
                data-cart={c.id}
                data-tone={c.tone}
                aria-pressed={loaded === c.id}
                aria-controls={c.id}
                onClick={() => load(c.id)}
              >
                <span className="cart-label">
                  <span className="cart-name">{c.name}</span>
                  <span className="cart-kind">{c.kind}</span>
                </span>
                <span className="cart-state">{loaded === c.id ? "Loaded" : "Insert"}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="cart-slot" aria-hidden="true" />
        <p className="map-hint">
          Pick a cartridge to load it. <kbd>←</kbd> <kbd>→</kbd> swap them.
        </p>
      </div>
      <div className="inventory">{children}</div>
    </div>
  );
}

/* ---------------- boss fight: OpenArc ---------------- */

const SEGS = 22;

export function BossFight({ hp, tests }: { hp: number; tests: string }) {
  const [left, setLeft] = useState(SEGS);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const done = left === 0;
  const run = () => {
    if (busy) return;
    if (done) {
      setLeft(SEGS);
      sfx("move");
      return;
    }
    if (store.unlock("boss")) sfx("unlock");
    if (reduced()) {
      setLeft(0);
      return;
    }
    setBusy(true);
    sfx("hit");
    let n = SEGS;
    timer.current = window.setInterval(() => {
      n--;
      setLeft(n);
      if (n <= 0) {
        window.clearInterval(timer.current);
        setBusy(false);
        sfx("coin");
      }
    }, 55);
  };

  return (
    <div className="boss" data-done={done || undefined}>
      <p className="boss-name">
        <Sprite map={SKULL} palette={SKULL_PAL} px={3} />
        Boss: Behaviour Drift
      </p>
      <div className="boss-hp">
        <span className="boss-hp-label">HP</span>
        <span className="boss-bar" aria-hidden="true">
          {Array.from({ length: SEGS }, (_, i) => (
            <i key={i} data-on={i < left || undefined} />
          ))}
        </span>
        <span className="boss-num tnum">
          {Math.round((hp * left) / SEGS)}/{hp}
        </span>
      </div>
      <p className="boss-copy" role="status">
        {done
          ? `Boss down. ${hp} behaviours, ${tests} tests, and not one of them needed a window.`
          : `One hit point per Arc behaviour. Your weapon is the suite: ${tests} tests.`}
      </p>
      <button type="button" className="boss-btn" onClick={run} disabled={busy}>
        {done ? "Rematch" : `Run ${tests} tests`}
      </button>
    </div>
  );
}

/* ---------------- contact: continue? + coin slot ---------------- */

const COIN_LINES = [
  "",
  "Credit accepted. Email was already free.",
  "Two credits. Still free.",
  "Three credits. The machine has no coin return, sorry.",
];

export function CoinSlot() {
  const { coins } = useArcade();
  const [count, setCount] = useState(9);
  const [armed, setArmed] = useState(false);
  const [paid, setPaid] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // the countdown only starts once the panel is actually on screen
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const io = new IntersectionObserver(([e]) => setArmed(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!armed || paid || count === 0) return;
    const t = window.setTimeout(() => setCount((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [armed, paid, count]);

  const insert = () => {
    const n = store.addCoin();
    setPaid(true);
    setCount(9);
    sfx("coin");
    if (n >= 3 && store.unlock("coins")) sfx("unlock");
  };

  const line = paid
    ? COIN_LINES[Math.min(coins, 3)] || COIN_LINES[1]
    : count === 0
      ? "Time's up. Nothing happens: this machine has no game over."
      : "";

  return (
    <div ref={ref} className="coin">
      <p className="coin-count" aria-hidden="true">
        <span className="tnum">{count}</span>
      </p>
      <div className="coin-side">
        <p className="coin-credits tnum">
          Credits <b>{coins}</b>
        </p>
        <button type="button" className="coin-btn" onClick={insert}>
          <span className="coin-icon" aria-hidden="true" />
          Insert coin
        </button>
      </div>
      <p className="coin-line" role="status">
        {line}
      </p>
    </div>
  );
}

/* ---------------- Bengaluru clock ---------------- */

export function IstClock() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    let timer = 0;
    const tick = () => {
      setT(fmt.format(new Date()));
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  // without JS the cell still says which timezone it is
  return <span className="tnum">{t ?? "UTC+5:30"}</span>;
}
