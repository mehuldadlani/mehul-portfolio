"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

/* Bengaluru time, to the minute. The server renders the fallback, so the
   static HTML never carries a stale time. */
export function Clock({ fallback }: { fallback: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      setNow(fmt.format(new Date()));
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    const wake = () => {
      window.clearTimeout(timer);
      if (!document.hidden) tick();
    };
    tick();
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return now ? <time dateTime={now}>{now}</time> : <span>{fallback}</span>;
}
