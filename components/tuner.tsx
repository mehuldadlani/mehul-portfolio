"use client";

import Link from "next/link";
import { useState } from "react";
import { Knob } from "@/components/knob";
import { sound } from "@/lib/sound";

export type Station = { freq: number; label: string; href: string };

const MIN = 88;
const MAX = 108;

/* The 404: a tuner with nothing on this frequency. Turn the dial
   until it lands on a station that exists. */
export function Tuner({ stations }: { stations: Station[] }) {
  const [freq, setFreq] = useState(94.5);
  const nearest = stations.reduce((a, b) =>
    Math.abs(b.freq - freq) < Math.abs(a.freq - freq) ? b : a
  );
  const gap = Math.abs(nearest.freq - freq);
  const locked = gap < 0.01;
  const bars = locked ? 5 : Math.max(0, 4 - Math.ceil(gap / 0.5));

  return (
    <div className="faceplate theme-device w-full max-w-[30rem] p-2">
      <div className="lcd px-5 py-5">
        <div className="flex items-end justify-between gap-4">
          <p className="text-[3.25rem] leading-none sm:text-[4.25rem]">
            {freq.toFixed(1)}
            <span className="ml-2 text-xl text-[#a3b46a]">FM</span>
          </p>
          <div className="flex items-end gap-1 pb-1" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className="w-2 rounded-[1px]"
                style={{
                  height: 6 + n * 5,
                  background: n <= bars ? "var(--signal)" : "rgb(212 255 58 / 0.16)",
                }}
              />
            ))}
          </div>
        </div>
        <p className="mt-3 min-h-7 text-xl" role="status">
          {locked ? `Locked: ${nearest.label}` : bars > 0 ? "Getting warmer" : "No signal"}
        </p>
      </div>

      <div className="flex items-center gap-5 px-4 py-3 sm:px-5">
        <Knob
          label="Frequency"
          min={MIN}
          max={MAX}
          step={0.5}
          value={freq}
          valueText={`${freq.toFixed(1)} FM`}
          travel={420}
          onChange={(v) => {
            setFreq(v);
            if (stations.some((s) => Math.abs(s.freq - v) < 0.01)) sound.play("ok");
          }}
        />
        <div className="min-w-0 flex-1">
          {locked ? (
            <Link href={nearest.href} className="btn btn-signal w-full">
              Go to {nearest.label}
            </Link>
          ) : (
            <p className="text-[0.9375rem] leading-snug text-muted">
              Drag the dial, or use the arrow keys, until it locks on a station.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
