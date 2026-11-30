"use client";

import { useEffect, useState } from "react";
import { copyText, toast } from "@/lib/bus";
import { sound } from "@/lib/sound";
import { Check, Copy } from "@/components/icons";

export function CopyEmail({ email, className = "" }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      className={`btn ${className}`}
      onClick={async () => {
        const ok = await copyText(email);
        if (ok) {
          sound.play("ok");
          setCopied(true);
        } else {
          toast(email);
        }
      }}
    >
      {copied ? <Check /> : <Copy />}
      <span aria-live="polite">{copied ? "Copied. No pressure." : "Copy email"}</span>
    </button>
  );
}
