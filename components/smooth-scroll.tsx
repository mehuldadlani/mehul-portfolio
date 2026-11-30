"use client";

import { useEffect, useState } from "react";
import { ReactLenis } from "lenis/react";

/* Wheel smoothing only: touch stays native, anchors still honour
   scroll-margin, and nothing mounts under prefers-reduced-motion. */
export function SmoothScroll() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setOn(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (!on) return null;
  return (
    <ReactLenis
      root
      options={{ lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: true, autoRaf: true }}
    />
  );
}
