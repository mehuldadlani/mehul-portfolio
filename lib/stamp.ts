/* The approval stamps on the title block. They persist, so a returning
   visitor finds the drawing already checked. */

export type Stamp = { rot: number; dx: number; dy: number };
export type StampState = { stamps: Stamp[]; date: string; fresh: number; cleared: boolean };

const KEY = "md-stamp";
export const MAX_STAMPS = 4;
const OFFSETS = [
  [0, 0],
  [-4, -4],
  [4, 3],
  [-2, 5],
];
const EMPTY: StampState = { stamps: [], date: "", fresh: 0, cleared: false };

let state = EMPTY;
let read = false;
const listeners = new Set<() => void>();

function load() {
  if (read) return;
  read = true;
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (saved && Array.isArray(saved.stamps) && saved.stamps.length)
      // fresh marks where this visit's stamps start, so only new ones animate
      state = { stamps: saved.stamps.slice(0, MAX_STAMPS), date: String(saved.date), fresh: saved.stamps.length, cleared: false };
  } catch {
    /* storage blocked or malformed: start unstamped */
  }
}

function commit(next: StampState) {
  state = next;
  try {
    if (next.stamps.length) window.localStorage.setItem(KEY, JSON.stringify({ stamps: next.stamps, date: next.date }));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function subscribeStamps(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function stampState() {
  load();
  return state;
}

export const noStamps = () => EMPTY;

export function addStamp() {
  load();
  const n = state.stamps.length;
  if (n >= MAX_STAMPS) return;
  const d = new Date();
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const rot = Math.round((Math.random() * 14 - 7) * 10) / 10;
  commit({ stamps: [...state.stamps, { rot, dx: OFFSETS[n][0], dy: OFFSETS[n][1] }], date: state.date || iso, fresh: state.fresh, cleared: false });
}

export function clearStamps() {
  load();
  commit({ stamps: [], date: "", fresh: 0, cleared: true });
}
