/* Tiny external store for the arcade layer: secrets, sound, toasts.
   Persisted to localStorage; every access is guarded (private windows,
   blocked storage) so the page works without it. */

export type SecretId = "thorough" | "diligence" | "konami" | "completionist";

export const SECRETS: { id: SecretId; title: string; desc: string; hint: string }[] = [
  { id: "diligence", title: "Due Diligence", desc: "Opened the résumé. Paperwork respected.", hint: "Check the paperwork." },
  { id: "thorough", title: "Thorough Recruiter", desc: "Scrolled all the way to the credits.", hint: "Read to the very end." },
  { id: "completionist", title: "Completionist", desc: "Opened every level on the world map.", hint: "Visit every level." },
  { id: "konami", title: "Cheater (respect)", desc: "Entered the code. We all know the code.", hint: "↑ ↑ ↓ ↓ ← → ← → B A" },
];

type State = {
  unlocked: Partial<Record<SecretId, number>>;
  sound: boolean;
  toast: { id: number; title: string; desc: string } | null;
};

const KEY = "md26.save";
let state: State = { unlocked: {}, sound: false, toast: null };
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      state = { ...state, unlocked: s.unlocked ?? {}, sound: !!s.sound };
    }
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ unlocked: state.unlocked, sound: state.sound }));
  } catch {}
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  subs.forEach((f) => f());
}

export const store = {
  subscribe(f: () => void) {
    load();
    subs.add(f);
    return () => subs.delete(f);
  },
  get(): State {
    load();
    return state;
  },
  server(): State {
    return SERVER;
  },
  unlock(id: SecretId) {
    load();
    if (state.unlocked[id]) return false;
    const s = SECRETS.find((x) => x.id === id)!;
    set({
      unlocked: { ...state.unlocked, [id]: Date.now() },
      toast: { id: Date.now(), title: s.title, desc: s.desc },
    });
    save();
    return true;
  },
  setSound(on: boolean) {
    set({ sound: on });
    save();
  },
  dismissToast() {
    set({ toast: null });
  },
  reset() {
    set({ unlocked: {} });
    save();
  },
};

const SERVER: State = { unlocked: {}, sound: false, toast: null };
