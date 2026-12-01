"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });

/* How much ink an hour of the day gets. A drawing of day and night, not an almanac. */
const tone = (h: number) => (h < 5 || h >= 20 ? "tone-75" : h < 6 || h >= 19 ? "tone-50" : h < 7 || h >= 18 ? "tone-25" : "");

/* Bangalore time, ticking once a minute. Server HTML carries the zone. */
export function Clock({ zone }: { zone: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);
  const hour = now ? Number(now.slice(0, 2)) % 24 : -1;
  return (
    <>
      <p className="cell-value tabular-nums" suppressHydrationWarning>
        {now ? <time>{now}</time> : "IST"}
      </p>
      <p className="meta text-muted">{zone}</p>
      <div aria-hidden className="mt-3 flex h-4 border border-fg">
        {Array.from({ length: 24 }, (_, h) => (
          <i key={h} className={`flex-1 ${h === hour ? "bg-accent" : tone(h)}`} />
        ))}
      </div>
    </>
  );
}
