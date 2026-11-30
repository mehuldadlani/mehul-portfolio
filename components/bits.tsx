"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "./icons";

export type Cutout = "island" | "notch" | "punch";
export const CUTOUT_LABEL: Record<Cutout, string> = {
  island: "Dynamic Island",
  notch: "Notch",
  punch: "Hole-punch",
};

export function emit(name: "pocket:toast" | "pocket:cutout", detail: unknown) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  return (
    <button
      type="button"
      className="row row-action"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          emit("pocket:toast", { id: "copied", text: "Email copied" });
          window.clearTimeout(t.current);
          t.current = window.setTimeout(() => setCopied(false), 1800);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
    >
      <span className="row-label">{copied ? "Copied to clipboard" : "Copy email address"}</span>
      {copied ? <Check className="row-go" /> : <Copy className="row-go" />}
    </button>
  );
}

export function CutoutPicker() {
  const [shape, setShape] = useState<Cutout>("island");
  return (
    <div className="picker">
      <p className="picker-label" id="picker-label">
        Try it: pick a cutout and watch the island.
      </p>
      <div className="segmented" role="radiogroup" aria-labelledby="picker-label">
        {(Object.keys(CUTOUT_LABEL) as Cutout[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={shape === k}
            className="seg"
            onClick={() => {
              setShape(k);
              emit("pocket:cutout", k);
            }}
          >
            {CUTOUT_LABEL[k]}
          </button>
        ))}
      </div>
    </div>
  );
}
