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
