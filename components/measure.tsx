"use client";

import { useEffect, useState } from "react";
import { play } from "@/lib/sound";
import { profile } from "@/lib/content";

/* Reads the real rendered size of an element, so the dimension line
   reports a true measurement instead of a decorative number. */
export function Measure({ target, axis, fallback }: { target: string; axis: "w" | "h"; fallback: string }) {
  const [px, setPx] = useState<number | null>(null);

  useEffect(() => {
    const node = document.getElementById(target);
    if (!node) return;
    const read = () => {
      const r = node.getBoundingClientRect();
      setPx(Math.round(axis === "w" ? r.width : r.height));
    };
    const ro = new ResizeObserver(read);
    ro.observe(node);
    document.fonts?.ready.then(read);
    return () => ro.disconnect();
  }, [target, axis]);

  return <>{px === null ? fallback : `${px} px`}</>;
}

export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn"
      onClick={() => {
        navigator.clipboard?.writeText(profile.email).then(() => {
          setCopied(true);
          play("ok");
          window.setTimeout(() => setCopied(false), 1600);
        });
      }}
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
    </button>
  );
}

/* the hour where Mehul is, so nobody has to do the UTC+5:30 sum */
export function LocalTime({ fallback }: { fallback: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const t = window.setInterval(tick, 30_000);
    return () => window.clearInterval(t);
  }, []);
  // phones get the short form so the dimension line keeps its arrows
  const [zone, offset] = fallback.split(" · ");
  if (!now) return <>{fallback}</>;
  return (
    <>
      {now}
      <span className="hidden sm:inline"> in Bangalore,</span> {zone}
      {offset && <span className="hidden sm:inline"> · {offset}</span>}
    </>
  );
}
