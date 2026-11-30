/* Opt-in UI sound. Every tone is synthesised with the Web Audio API,
   so there are no audio files to download. Off until the visitor
   turns it on; the choice is kept in localStorage. */

export type Sfx = "tick" | "detent" | "on" | "off" | "ok";

const KEY = "signal:sound";
const listeners = new Set<() => void>();

let enabled = false;
let loaded = false;
let ctx: AudioContext | null = null;

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    enabled = window.localStorage.getItem(KEY) === "on";
  } catch {
    /* storage blocked: stay off */
  }
}

function tone(
  ac: AudioContext,
  type: OscillatorType,
  from: number,
  to: number,
  dur: number,
  vol: number,
  delay = 0
) {
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.01);
}

function synth(kind: Sfx) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    switch (kind) {
      case "tick":
        tone(ctx, "square", 1500, 500, 0.028, 0.035);
        break;
      case "detent":
        tone(ctx, "triangle", 2600, 1700, 0.016, 0.05);
        break;
      case "on":
        tone(ctx, "sine", 520, 540, 0.07, 0.07);
        tone(ctx, "sine", 780, 800, 0.11, 0.07, 0.07);
        break;
      case "off":
        tone(ctx, "sine", 780, 760, 0.07, 0.07);
        tone(ctx, "sine", 520, 500, 0.11, 0.07, 0.07);
        break;
      case "ok":
        tone(ctx, "sine", 880, 890, 0.06, 0.06);
        tone(ctx, "sine", 1320, 1330, 0.12, 0.06, 0.06);
        break;
    }
  } catch {
    /* no audio device: stay silent */
  }
}

export const sound = {
  subscribe(fn: () => void) {
    load();
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  getSnapshot() {
    load();
    return enabled;
  },
  getServerSnapshot() {
    return false;
  },
  set(on: boolean) {
    load();
    if (on === enabled) return;
    if (!on) synth("off");
    enabled = on;
    if (on) synth("on");
    try {
      window.localStorage.setItem(KEY, on ? "on" : "off");
    } catch {
      /* ignore */
    }
    listeners.forEach((fn) => fn());
  },
  toggle() {
    sound.set(!sound.getSnapshot());
  },
  play(kind: Sfx) {
    if (sound.getSnapshot()) synth(kind);
  },
};
