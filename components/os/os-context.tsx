"use client";

import { createContext, useContext } from "react";
import type { Live } from "@/lib/live";
import type { AppId } from "./icons";

export type Pos = { x: number; y: number };

export type Overlay = "spotlight" | "saver" | "panic";

export type Note = {
  id: string;
  icon: AppId | "battery";
  title: string;
  body: string;
  /** opens this app from the banner */
  app?: AppId;
  action?: string;
};

export type Os = {
  live: Live;
  overlay: Overlay | null;
  setOverlay: (o: Overlay | null) => void;
  notify: (n: Note) => void;
  order: AppId[];
  min: AppId[];
  zoomed: AppId[];
  pos: Partial<Record<AppId, Pos>>;
  focused: AppId | null;
  open: (id: AppId) => void;
  close: (id: AppId) => void;
  minimize: (id: AppId) => void;
  toggleZoom: (id: AppId) => void;
  focus: (id: AppId) => void;
  move: (id: AppId, p: Pos) => void;
};

export const OsContext = createContext<Os | null>(null);

export function useOs(): Os {
  const os = useContext(OsContext);
  if (!os) throw new Error("useOs outside <Desktop>");
  return os;
}

export const APPS: Record<AppId, { title: string; label: string }> = {
  about: { title: "About This Mehul", label: "About" },
  experience: { title: "System Report: Experience", label: "Experience" },
  projects: { title: "Projects", label: "Projects" },
  photos: { title: "Photos: Klydo", label: "Photos" },
  awards: { title: "Achievements: Awards", label: "Awards" },
  mail: { title: "Mail: New message", label: "Mail" },
  terminal: { title: "Terminal", label: "Terminal" },
  activity: { title: "Activity Monitor", label: "Activity" },
  trash: { title: "Trash", label: "Trash" },
  settings: { title: "System Settings", label: "Settings" },
  bugsweeper: { title: "Bugsweeper", label: "Bugsweeper" },
};

export const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;

/* Saved settings live on <html data-*> (restored by the boot script before
   first paint) and in localStorage. "mos:prefs" tells open panels to re-read. */
export type PrefKey = "theme" | "wall" | "sound" | "saver";

export function setPref(key: PrefKey, value: string, fallback: string) {
  const d = document.documentElement.dataset;
  if (value === fallback) delete d[key];
  else d[key] = value;
  try {
    if (value === fallback) localStorage.removeItem(`mos-${key}`);
    else localStorage.setItem(`mos-${key}`, value);
  } catch {
    /* private mode: the setting just won't persist */
  }
  window.dispatchEvent(new Event("mos:prefs"));
}

export const getPref = (key: PrefKey, fallback: string) => document.documentElement.dataset[key] ?? fallback;

/* Opt-in sound effects, synthesised so there are no audio files. Silent
   unless Sound is switched on in System Settings. */
let audio: AudioContext | null = null;

export function sfx(kind: "trash" | "note" | "panic") {
  if (typeof window === "undefined" || document.documentElement.dataset.sound !== "on") return;
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    if (kind === "trash") {
      // paper crumple: a short burst of filtered noise
      const len = Math.floor(ctx.sampleRate * 0.32);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2 * (i % 900 < 500 ? 1 : 0.25);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 2400;
      src.connect(band).connect(gain);
      gain.gain.setValueAtTime(0.22, t);
      src.start(t);
      return;
    }
    const notes = kind === "note" ? [660, 880] : [196, 147];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = kind === "note" ? "sine" : "square";
      osc.frequency.value = f;
      osc.connect(gain);
      osc.start(t + i * 0.11);
      osc.stop(t + i * 0.11 + 0.16);
    });
    gain.gain.setValueAtTime(kind === "note" ? 0.07 : 0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  } catch {
    /* no audio device: stay silent */
  }
}

/* A button that opens an app. Renders as a link to the section so it still
   works as an in-page anchor before hydration and with JS off. */
export function OpenApp({
  app,
  className,
  children,
}: {
  app: AppId;
  className?: string;
  children: React.ReactNode;
}) {
  const os = useOs();
  return (
    <a
      href={`#${app}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        os.open(app);
      }}
    >
      {children}
    </a>
  );
}
