"use client";

import { useEffect, useState } from "react";

/* "Paper" / "Ink" edition toggle. The swap is wiped in with a circular
   clip-path from the click point via the View Transitions API; without it
   (or with reduced motion) the theme just switches. */
export function EditionToggle() {
  const [ink, setInk] = useState(false);

  useEffect(() => {
    setInk(document.documentElement.dataset.theme === "dark");
  }, []);

  const apply = (next: boolean) => {
    const root = document.documentElement;
    if (next) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    try {
      localStorage.setItem("edition", next ? "ink" : "paper");
    } catch {}
    setInk(next);
  };

  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = !ink;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      apply(next);
      return;
    }
    const x = e.clientX || window.innerWidth - 40;
    const y = e.clientY || 32;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const vt = document.startViewTransition(() => apply(next));
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
  };

  return (
    <button type="button" className="edition" aria-pressed={ink} onClick={onClick}>
      <span className="edition-swatch" aria-hidden="true" />
      <span>{ink ? "Paper edition" : "Ink edition"}</span>
    </button>
  );
}

/* Local time in Bangalore, updated on the minute. Server renders just "IST". */
export function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setTime(fmt.format(new Date()));
      t = setTimeout(tick, 60_000 - (Date.now() % 60_000));
    };
    tick();
    return () => clearTimeout(t);
  }, []);

  return (
    <span className="local-time">
      {time ? <time>{time}</time> : null} IST
    </span>
  );
}
