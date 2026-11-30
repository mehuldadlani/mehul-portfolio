"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/content";

/* One-time console signature for visitors who open devtools */
export function ConsoleSig() {
  useEffect(() => {
    console.log(
      `%cmehuldadlani.dev%c\n> Next.js · raw WebGL · no animation library\n> Reading the console? Talk shop: ${profile.email}`,
      "color:#86c6f4;font-family:monospace;letter-spacing:0.2em;",
      "font-family:monospace;"
    );
  }, []);
  return null;
}

/* Local time in Bangalore, updated once a minute (not every second) */
export function LocalTime({ className = "" }: { className?: string }) {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={`tabular-nums ${className}`} suppressHydrationWarning>
      {t ?? "--:--"} IST
    </span>
  );
}

/* Copy email with inline confirmation; falls back to mailto */
export function CopyEmail({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }
  return (
    <button type="button" onClick={copy} className={className} aria-live="polite">
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
