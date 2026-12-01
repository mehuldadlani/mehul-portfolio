/* Opt-in UI sounds. Off until the visitor turns them on; the choice persists. */

type Kind = "tick" | "snap" | "ok" | "stamp" | "whoosh";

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

/* filtered white noise: the thud of a stamp, the rush of a paper plane */
function noise(ac: AudioContext, at: number, dur: number, gain: number, type: BiquadFilterType, from: number, to = from) {
  const n = Math.ceil(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, n, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(from, at);
  if (to !== from) f.frequency.exponentialRampToValueAtTime(to, at + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(at);
}

export function play(kind: Kind) {
  load();
  if (!on) return;
  // lets tests (and nothing else) observe which sound a press asked for
  window.dispatchEvent(new CustomEvent("sfx", { detail: kind }));
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    if (kind === "tick") blip(ctx, 1900, t, 0.03, 0.035, "triangle");
    if (kind === "snap") {
      blip(ctx, 170, t, 0.09, 0.14, "sine");
      blip(ctx, 2400, t, 0.015, 0.03, "square");
    }
    if (kind === "stamp") {
      noise(ctx, t, 0.06, 0.22, "lowpass", 380);
      blip(ctx, 70, t, 0.09, 0.16, "sine");
    }
    if (kind === "whoosh") noise(ctx, t, 0.26, 0.05, "bandpass", 600, 2400);
    if (kind === "ok") {
      blip(ctx, 660, t, 0.07, 0.05, "triangle");
      blip(ctx, 990, t + 0.07, 0.1, 0.05, "triangle");
    }
  } catch {
    /* audio unavailable */
  }
}
