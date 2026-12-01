"use client";

import { useEffect } from "react";

/* Fallback for browsers without CSS scroll-driven animations.
   Where `animation-timeline: view()` exists, globals.css drives --p and --e
   and this component does nothing. Otherwise it writes the same two numbers
   for every [data-k] element that is on screen:
     --p  0 → 1 across the whole pass through the viewport
     --e  0 → 1 over the entrance (eased out), then holds */
export function Kinetic() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const live = new Set<HTMLElement>();
    let frame = 0;

    const paint = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of live) {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        const t = Math.min(1, p / 0.45);
        const e = 1 - Math.pow(1 - t, 3);
        el.style.setProperty("--p", p.toFixed(4));
        el.style.setProperty("--e", e.toFixed(4));
      }
    };
    const queue = () => {
      if (!frame && live.size) frame = requestAnimationFrame(paint);
    };

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) live.add(el);
        else live.delete(el);
      }
      queue();
    });
    document.querySelectorAll<HTMLElement>("[data-k]").forEach((el) => io.observe(el));

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
