"use client";

import Image from "next/image";
import { useState } from "react";
import type { Shot } from "@/lib/content";

/* One large screenshot with a row of labelled selector keys.
   Without JS the first shot stays visible. */
export function ShotGallery({ shots, labels }: { shots: Shot[]; labels: string[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="shot relative" style={{ aspectRatio: `${shots[0].w} / ${shots[0].h}` }}>
        {shots.map((s, i) => (
          <Image
            key={s.src}
            src={s.src}
            alt={s.alt}
            width={s.w}
            height={s.h}
            sizes="(min-width: 1024px) 60vw, 100vw"
            aria-hidden={i !== active}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      <div role="group" aria-label="Choose a screenshot" className="mt-3 flex flex-wrap gap-2">
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`press min-h-11 rounded-[10px] border px-4 text-[0.9375rem] font-semibold transition-colors ${
              i === active
                ? "border-signal bg-signal text-ink"
                : "border-line text-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
