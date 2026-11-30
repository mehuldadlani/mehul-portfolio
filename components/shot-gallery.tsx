"use client";

import Image from "next/image";
import { useState } from "react";
import type { Shot } from "@/lib/content";

export type GalleryShot = Shot & { blur?: string };

/* One large screenshot with a row of labelled selector keys.
   Only the first shot is in the server HTML (so it works without JS);
   the others mount the first time they are chosen and stay mounted. */
export function ShotGallery({ shots, labels }: { shots: GalleryShot[]; labels: string[] }) {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set([0]));
  return (
    <div>
      <div className="shot relative" style={{ aspectRatio: `${shots[0].w} / ${shots[0].h}` }}>
        {shots.map((s, i) =>
          seen.has(i) ? (
            <Image
              key={s.src}
              src={s.src}
              alt={s.alt}
              width={s.w}
              height={s.h}
              sizes="(min-width: 1024px) 60vw, 100vw"
              placeholder={s.blur ? "blur" : "empty"}
              blurDataURL={s.blur}
              aria-hidden={i !== active}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                i === active ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : null
        )}
      </div>
      <div role="group" aria-label="Choose a screenshot" className="mt-3 flex flex-wrap gap-2">
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === active}
            onClick={() => {
              setActive(i);
              setSeen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
            }}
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
