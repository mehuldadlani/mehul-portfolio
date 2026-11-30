"use client";

import { useEffect, useRef, useState } from "react";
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

const FLIGHTS = ["Copied. Also sent by plane, for redundancy.", "Copied again. The first plane is still in the air.", "Copied. Airspace is getting busy."];
const PLANE =
  '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2.5 12.5 25.5 3l-7 21.5-5-8.5ZM25.5 3 13.5 16"/></svg>';
let flights = 0;

/* Copies the address and, because one channel is never enough, also sends a
   paper plane. The plane leaves the redline field and is removed. */
export function CopyEmail() {
  const [msg, setMsg] = useState<string | null>(null);
  const li = useRef<HTMLLIElement>(null);
  const timer = useRef(0);

  function fly() {
    const host = li.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const plane = document.createElement("span");
    plane.dataset.qa = "plane";
    plane.className = "plane";
    plane.setAttribute("aria-hidden", "true");
    plane.innerHTML = PLANE;
    host.append(plane);
    // a shorter hop on phones; either way it ends outside the section, which clips it
    const far = window.innerWidth < 640 ? 60 : 90;
    const done = () => plane.remove();
    plane.animate(
      [
        { transform: "translate(0,0) rotate(-8deg)" },
        { transform: `translate(${far * 0.45}vw,-22vh) rotate(-18deg)`, offset: 0.6 },
        { transform: `translate(${far}vw,-30vh) rotate(-10deg)`, opacity: 0 },
      ],
      { duration: 900, easing: "cubic-bezier(0.3,0,0.2,1)", fill: "forwards" },
    ).onfinish = done;
    window.setTimeout(done, 1000);
  }

  function show(text: string) {
    setMsg(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 2400);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      return show(`${profile.email}, copy it the old way`);
    }
    show(FLIGHTS[Math.min(flights++, FLIGHTS.length - 1)]);
    play("whoosh");
    fly();
  }

  return (
    <>
      <li ref={li} className="relative">
        <button type="button" data-qa="copy-email" className="btn text-left" onClick={copy}>
          {/* phones keep the button short and put the line under the row */}
          <span className="sm:hidden">{msg?.startsWith("Copied") ? "Copied" : "Copy email"}</span>
          <span className="hidden sm:inline" aria-live="polite">
            {msg ?? "Copy email"}
          </span>
        </button>
      </li>
      <li className="order-last basis-full sm:hidden">
        <p data-qa="copy-status" role="status" className="text-[0.95rem] font-medium">
          {msg}
        </p>
      </li>
    </>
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
