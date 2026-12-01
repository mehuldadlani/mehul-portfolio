"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Shot } from "@/lib/content";
import { INKS, getPlate, rampColors, subscribe } from "@/lib/plate";

/* A screenshot printed through the same Bayer matrix and ink ramp as the
   hero plate. Hovering, focusing or tapping "develops" it: the dithered
   canvas dissolves away in Bayer order and the colour image shows through.
   Server HTML is the plain colour <img>, so no JS means no dither, not no
   picture. */

const CELL = 2;
const STEPS = 16;
// 4x4 Bayer order, used for the dissolve
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 8x8 thresholds for the print itself
const B8 = (() => {
  const out = new Float32Array(64);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      let v = 0;
      for (let bit = 0; bit < 3; bit++) {
        const xb = (x >> bit) & 1, yb = (y >> bit) & 1;
        v = v * 4 + ((xb ^ yb) * 2 + yb); // x's low bit lands highest: the classic matrix
      }
      out[y * 8 + x] = (v + 0.5) / 64;
    }
  return out;
})();

export function DitherImage({ shot, sizes, className = "" }: { shot: Shot; sizes: string; className?: string }) {
  const btn = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pinned, setPinned] = useState(false);
  const want = useRef({ hover: false, focus: false, pinned: false });
  const api = useRef<{ aim: () => void } | null>(null);

  useEffect(() => {
    const host = btn.current, cv = canvas.current;
    const img = host?.querySelector("img");
    if (!host || !cv || !img) return;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lum: Float32Array | null = null; // luminance per cell
    let base: ImageData | null = null; // the print, fully opaque
    let step = 0; // 0 = printed, STEPS = developed
    let timer = 0;
    let near = false;

    function sample() {
      const cols = Math.max(1, Math.round(host!.clientWidth / CELL));
      const rows = Math.max(1, Math.round(host!.clientHeight / CELL));
      if (!img!.complete || !img!.naturalWidth) return false;
      cv!.width = cols;
      cv!.height = rows;
      try {
        ctx!.drawImage(img!, 0, 0, cols, rows);
        const d = ctx!.getImageData(0, 0, cols, rows).data;
        lum = new Float32Array(cols * rows);
        for (let i = 0; i < lum.length; i++) {
          const l = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
          lum[i] = Math.pow(l, 0.72); // lift dark UIs so they don't print as a solid block
        }
      } catch {
        lum = null;
        return false;
      }
      return true;
    }

    function print() {
      if (!lum) return;
      const { ink, levels } = getPlate();
      const ramp = rampColors(INKS[ink], levels);
      const w = cv!.width, h = cv!.height;
      base = ctx!.createImageData(w, h);
      const px = base.data;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const q = Math.min(levels - 1, Math.floor(lum[i] * (levels - 1) + B8[(y & 7) * 8 + (x & 7)]));
          const c = ramp[q];
          px[i * 4] = c[0];
          px[i * 4 + 1] = c[1];
          px[i * 4 + 2] = c[2];
          px[i * 4 + 3] = 255;
        }
      paint();
    }

    function paint() {
      if (!base) return;
      const w = base.width;
      const out = new ImageData(new Uint8ClampedArray(base.data), w, base.height);
      if (step > 0) {
        const px = out.data;
        for (let y = 0; y < base.height; y++)
          for (let x = 0; x < w; x++) if (B4[(y & 3) * 4 + (x & 3)] < step) px[(y * w + x) * 4 + 3] = 0;
      }
      ctx!.putImageData(out, 0, 0);
      host!.dataset.step = String(step);
    }

    function aim() {
      const w = want.current;
      const target = w.hover || w.focus || w.pinned ? STEPS : 0;
      clearInterval(timer);
      if (reduce) {
        step = target;
        return paint();
      }
      timer = window.setInterval(() => {
        if (step === target) return clearInterval(timer);
        step += target > step ? 1 : -1;
        paint();
      }, 22);
    }
    api.current = { aim };

    const render = () => {
      if (near && sample()) print();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near && !base) render();
      },
      { rootMargin: "800px 0px" }
    );
    io.observe(host);
    img.addEventListener("load", render);
    let rw = host.clientWidth;
    const ro = new ResizeObserver(() => {
      if (host.clientWidth === rw) return;
      rw = host.clientWidth;
      render();
    });
    ro.observe(host);
    const off = subscribe(print);

    return () => {
      clearInterval(timer);
      io.disconnect();
      ro.disconnect();
      off();
      img.removeEventListener("load", render);
    };
  }, []);

  const set = (patch: Partial<typeof want.current>) => {
    Object.assign(want.current, patch);
    api.current?.aim();
  };

  return (
    <button
      ref={btn}
      type="button"
      className={`dimg ${className}`}
      aria-pressed={pinned}
      aria-label={`${shot.alt}. Printed as a dither; press to ${pinned ? "print it again" : "keep it in colour"}.`}
      onPointerEnter={(e) => e.pointerType === "mouse" && set({ hover: true })}
      onPointerLeave={() => set({ hover: false })}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && set({ focus: true })}
      onBlur={() => set({ focus: false })}
      onClick={() => {
        const next = !pinned;
        setPinned(next);
        set({ pinned: next });
      }}
    >
      <Image src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} sizes={sizes} />
      <canvas ref={canvas} aria-hidden />
    </button>
  );
}
