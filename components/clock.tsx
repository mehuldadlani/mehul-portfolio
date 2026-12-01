"use client";

import { useSyncExternalStore } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/* Re-renders on the minute boundary, and again when the tab comes back. */
function subscribe(fn: () => void) {
  let timer: number;
  const arm = () => {
    timer = window.setTimeout(() => {
      fn();
      arm();
    }, 60_000 - (Date.now() % 60_000) + 50);
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") fn();
  };
  arm();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

const now = () => fmt.format(new Date());

/* Bangalore local time. Without JS the fallback (the UTC offset) stays. */
export function Clock({ fallback }: { fallback: string }) {
  const time = useSyncExternalStore(subscribe, now, () => null);
  if (!time) return <span>{fallback}</span>;
  const [h, m] = time.split(":");
  return (
    <time dateTime={time} aria-label={`${time} in Bangalore`}>
      {h}
      <span className="colon">:</span>
      {m}
    </time>
  );
}

/* "2 h ago", recounted each minute. `at` is an ISO date; the fallback is
   the absolute date the server wrote, which is what stays without JS. */
const ago = (at: string) => {
  const min = Math.floor(Math.max(0, Date.now() - Date.parse(at)) / 60_000);
  if (min < 2) return "just now";
  if (min < 60) return `${min} min ago`;
  if (min < 48 * 60) return `${Math.floor(min / 60)} h ago`;
  const days = Math.floor(min / 1440);
  if (days < 60) return `${days} d ago`;
  if (days < 730) return `${Math.floor(days / 30.44)} mo ago`;
  return `${Math.floor(days / 365.25)} y ago`;
};

export function Ago({ at, fallback }: { at: string; fallback: string }) {
  const text = useSyncExternalStore(subscribe, () => ago(at), () => null);
  return (
    <time dateTime={at} title={fallback}>
      {text ?? fallback}
    </time>
  );
}
