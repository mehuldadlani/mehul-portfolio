"use client";

import { useEffect } from "react";
import { sound } from "@/lib/sound";

/* Progressive enhancement for the name. Hover flipping is pure CSS;
   this adds the detent sound and makes the flip work under a finger. */
export function NameFx({ targetId }: { targetId: string }) {
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    let last: Element | null = null;
    const timers = new Map<Element, number>();

    const hit = (ch: Element | null, touch: boolean) => {
      if (!ch || ch === last) return;
      last = ch;
      sound.play("detent");
      if (!touch) return;
      ch.classList.add("on");
      window.clearTimeout(timers.get(ch));
      timers.set(
        ch,
        window.setTimeout(() => ch.classList.remove("on"), 420)
      );
    };

    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hit((e.target as Element).closest(".ch"), false);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      hit(document.elementFromPoint(e.clientX, e.clientY)?.closest(".ch") ?? null, true);
    };
    const leave = () => (last = null);

    el.addEventListener("pointerover", over);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerover", over);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [targetId]);

  return null;
}
