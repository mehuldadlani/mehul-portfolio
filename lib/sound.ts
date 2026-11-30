/* Opt-in UI sounds. Off until the visitor turns them on; the choice persists. */

type Kind = "tick" | "snap" | "ok";

const KEY = "md-sound";
let on = false;
let read = false;
let ctx: AudioContext | null = null;
const listeners = new Set<() => void>();

function load() {
  if (read || typeof window === "undefined") return;
  read = true;
  try {
    on = window.localStorage.getItem(KEY) === "1";
  } catch {
    /* storage blocked: stay off */
  }
}

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function soundEnabled() {
  load();
  return on;
}

export function setSound(next: boolean) {
  on = next;
  read = true;
  try {
    window.localStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
  if (next) play("ok");
}

function blip(ac: AudioContext, freq: number, at: number, dur: number, gain: number, type: OscillatorType) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

export function play(kind: Kind) {
  load();
  if (!on) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    if (kind === "tick") blip(ctx, 1900, t, 0.03, 0.035, "triangle");
    if (kind === "snap") {
      blip(ctx, 170, t, 0.09, 0.14, "sine");
      blip(ctx, 2400, t, 0.015, 0.03, "square");
    }
    if (kind === "ok") {
      blip(ctx, 660, t, 0.07, 0.05, "triangle");
      blip(ctx, 990, t + 0.07, 0.1, 0.05, "triangle");
    }
  } catch {
    /* audio unavailable */
  }
}
