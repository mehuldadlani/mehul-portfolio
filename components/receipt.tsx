"use client";

import { useEffect, useRef } from "react";
import { CopyEmail } from "@/components/copy-email";
import { ArrowUpRight } from "@/components/icons";
import { sound } from "@/lib/sound";

export type Slip = {
  name: string;
  role: string;
  current: string;
  city: string;
  cv: string;
  email: string;
  rows: { value: string; label: string; href?: string }[];
};

/* zig-zag tear along the bottom edge of the paper */
const TEETH = 22;
const tear = `polygon(0 0, 100% 0, ${Array.from(
  { length: TEETH * 2 + 1 },
  (_, i) => `${(100 - (i / (TEETH * 2)) * 100).toFixed(2)}% ${i % 2 ? 10 : 100}%`
).join(", ")})`;

function Rule() {
  return <div aria-hidden className="my-3 border-t border-dashed border-[#111112]/55" />;
}

/* The recruiter path as a till receipt. Loaded on first open; every
   number comes from lib/content.ts and links to the same proof as the
   Receipts section. `signal` increments each time it should print. */
export default function Receipt({
  slip,
  signal,
  opener,
}: {
  slip: Slip;
  signal: number;
  opener: React.RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    sound.play("print");
  }, [signal]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      data-qa="receipt"
      data-lenis-prevent
      aria-label="The 30-second version"
      className="receipt"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      onClose={() => opener.current?.focus({ preventScroll: true })}
    >
      <div className="receipt-feed">
        <div className="receipt-paper px-5 pb-4 pt-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={close}
              className="-mr-2 flex min-h-11 items-center px-2 text-[0.8125rem] font-semibold underline underline-offset-4"
            >
              Close
            </button>
          </div>
          <p className="text-center text-[1.0625rem] font-bold uppercase leading-snug">
            {slip.name}
          </p>
          <p className="text-center uppercase">{slip.role}</p>
          <p className="text-center uppercase">
            {slip.current}, {slip.city}
          </p>
          <Rule />
          <ul>
            {slip.rows.map((r) => {
              const external = r.href?.startsWith("http");
              return (
                <li key={r.label}>
                  <a
                    href={r.href}
                    {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                    onClick={close}
                    className="grid min-h-11 grid-cols-[5.75rem_1fr] items-center gap-x-2 py-1 hover:bg-[#111112]/8"
                  >
                    <span className="dot text-[1.5rem] leading-none">{r.value}</span>
                    <span className="leading-snug underline decoration-[#111112]/40 underline-offset-4">
                      {r.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          <Rule />
          <dl className="grid grid-cols-[1fr_auto] gap-y-1 uppercase">
            <dt>Items</dt>
            <dd className="dot text-right text-base">{slip.rows.length}</dd>
            <dt>Buzzwords</dt>
            <dd className="dot text-right text-base">0</dd>
            <dt>Reading time</dt>
            <dd className="dot text-right text-base">30 sec</dd>
          </dl>
          <Rule />
          <div className="grid gap-2">
            <a href={slip.cv} target="_blank" rel="noreferrer" className="btn btn-signal">
              Résumé <ArrowUpRight />
            </a>
            <CopyEmail email={slip.email} />
          </div>
          <p className="mt-4 text-center uppercase leading-snug">
            Thank you for skimming.
            <br />
            No refunds on time spent turning the dial.
          </p>
        </div>
        <div aria-hidden className="receipt-tear" style={{ clipPath: tear }} />
      </div>
    </dialog>
  );
}
