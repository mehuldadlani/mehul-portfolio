/* Opt-in chiptune blips via Web Audio. Square/triangle waves, no files.
   The AudioContext is created lazily on the first sound after the user
   turns SFX on, which is always inside a user gesture. */

import { store } from "./arcade-store";

let ctx: AudioContext | null = null;

function ac() {
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = "square", vol = 0.05) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const SOUNDS = {
  move: () => tone(660, 0, 0.05, "square", 0.03),
  open: () => {
    tone(523, 0, 0.07);
    tone(784, 0.07, 0.1);
  },
  on: () => {
    tone(392, 0, 0.06);
    tone(523, 0.06, 0.06);
    tone(659, 0.12, 0.12);
  },
  coin: () => {
    tone(988, 0, 0.06);
    tone(1319, 0.06, 0.16);
  },
  hit: () => {
    tone(196, 0, 0.12, "square", 0.05);
    tone(147, 0.1, 0.18, "square", 0.05);
  },
  over: () => {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.14, 0.16, "triangle", 0.06));
  },
  unlock: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.12, "square", 0.045));
    tone(1047, 0.32, 0.3, "triangle", 0.06);
  },
};

export function sfx(name: keyof typeof SOUNDS, force = false) {
  if (typeof window === "undefined") return;
  if (!force && !store.get().sound) return;
  try {
    SOUNDS[name]();
  } catch {}
}
