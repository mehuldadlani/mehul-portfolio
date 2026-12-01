"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/* Smooth wheel scrolling. Touch stays native, and anyone who asked for
   reduced motion gets the browser's own scrolling untouched. */
export function SmoothScroll() {
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    const sync = () => {
      lenis?.destroy();
      lenis = calm.matches ? null : new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: true, autoRaf: true });
    };
    sync();
    calm.addEventListener("change", sync);
    return () => {
      calm.removeEventListener("change", sync);
      lenis?.destroy();
    };
  }, []);
  return null;
}
