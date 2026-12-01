/* Tiny external store for the arcade layer: secrets, sound, toasts.
   Persisted to localStorage; every access is guarded (private windows,
   blocked storage) so the page works without it. */

export type SecretId =
  | "thorough"
  | "diligence"
  | "konami"
  | "completionist"
  | "nightowl"
  | "speedrun"
  | "highscore"
  | "coins"
  | "carts"
  | "boss"
  | "breaker";

/* score needed in Ship It for the "Release Manager" secret */
export const SHIP_GOAL = 10;

export const SECRETS: { id: SecretId; title: string; desc: string; hint: string }[] = [
  { id: "diligence", title: "Due Diligence", desc: "Opened the résumé. Paperwork respected.", hint: "Check the paperwork." },
  { id: "thorough", title: "Thorough Recruiter", desc: "Scrolled all the way to the credits.", hint: "Read to the very end." },
  { id: "completionist", title: "Completionist", desc: "Opened every level on the world map.", hint: "Visit every level." },
  { id: "konami", title: "Cheater (respect)", desc: "Entered the code. We all know the code.", hint: "↑ ↑ ↓ ↓ ← → ← → B A" },
  { id: "highscore", title: "Release Manager", desc: `Shipped ${SHIP_GOAL} releases in one run of Ship It.`, hint: `Ship ${SHIP_GOAL} in the mini-game.` },
  { id: "carts", title: "Cartridge Collector", desc: "Loaded all three cartridges. Nobody had to blow on them.", hint: "Try every cartridge." },
  { id: "boss", title: "Test Runner", desc: "Threw the whole suite at the OpenArc boss.", hint: "There is a boss in Projects." },
  { id: "breaker", title: "Broke the Credits", desc: "Cleared every brick in Credits Breaker. Somebody has to retype those.", hint: "The credits can be broken." },
  { id: "coins", title: "Big Spender", desc: "Put three coins into a machine that is free.", hint: "The Contact screen takes coins." },
  { id: "speedrun", title: "Speedrunner", desc: "Reached Contact in under 10 seconds. Any%.", hint: "Get to Contact in under 10 seconds." },
  { id: "nightowl", title: "Night Owl", desc: "Visited between midnight and 5 am Bengaluru time.", hint: "Visit while Bengaluru is asleep." },
];

type State = {
  unlocked: Partial<Record<SecretId, number>>;
  sound: boolean;
  hi: number; // Ship It high score
  coins: number; // coins put into the Contact screen
  brk: number; // Credits Breaker best score
  playing: boolean; // Ship It is on the title screen (not persisted)
  toast: { id: number; title: string; desc: string } | null;
};

const KEY = "md26.save";
const EMPTY: State = { unlocked: {}, sound: false, hi: 0, coins: 0, brk: 0, playing: false, toast: null };
let state: State = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      state = { ...state, unlocked: s.unlocked ?? {}, sound: !!s.sound, hi: Number(s.hi) || 0, coins: Number(s.coins) || 0, brk: Number(s.brk) || 0 };
    }
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ unlocked: state.unlocked, sound: state.sound, hi: state.hi, coins: state.coins, brk: state.brk }));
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
  setHi(n: number) {
    if (n <= state.hi) return;
    set({ hi: n });
    save();
  },
  setBrk(n: number) {
    if (n <= state.brk) return;
    set({ brk: n });
    save();
  },
  addCoin() {
    set({ coins: state.coins + 1 });
    save();
    return state.coins;
  },
  setPlaying(on: boolean) {
    set({ playing: on });
  },
  reset() {
    set({ unlocked: {}, hi: 0, coins: 0, brk: 0 });
    save();
  },
};

const SERVER: State = EMPTY;
