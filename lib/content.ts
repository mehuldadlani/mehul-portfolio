/* ------------------------------------------------------------------
   Single source of truth for every word and number on the site.
   Every claim here is sourced from the CV, the Klydo retrospective,
   or the project READMEs. Do not invent figures.
------------------------------------------------------------------ */

export const SITE = "https://www.mehuldadlani.dev";

export const profile = {
  name: "Mehul Dadlani",
  first: "Mehul",
  last: "Dadlani",
  role: "Product Engineer",
  location: "Bangalore, India",
  timezone: "IST · UTC+5:30",
  email: "mehuldadlani13@gmail.com",
  github: "https://github.com/mehuldadlani",
  githubHandle: "mehuldadlani",
  linkedin: "https://www.linkedin.com/in/mehuldadlani/",
  cv: "https://cv.mehuldadlani.dev",
  status: "Building at Confido Health",
  current: "Confido Health",
  // The one sentence a recruiter should be able to repeat.
  lead: "I build products end to end — mobile, native and the release train behind them.",
  bio: "Product engineer in Bangalore, now at Confido Health. Before that I took a Flutter commerce app to 100K+ installs and 50+ production releases, built a server-driven UI that cut ship time from weeks to hours, and build native Mac software in Swift on the side. Cyber Security degree, Web3 in production, a few hackathon wins.",
};

export type Receipt = { value: string; label: string; href?: string };

/* hard numbers, each with a source behind the link */
export const receipts: Receipt[] = [
  { value: "100K+", label: "installs on the Klydo app", href: "https://klydo.mehuldadlani.dev" },
  { value: "50+", label: "production releases shipped", href: "https://klydo.mehuldadlani.dev" },
  { value: "2,600+", label: "tests in OpenArc, my Mac browser", href: "#openarc" },
  { value: "5", label: "hackathon and CTF podiums", href: "#awards" },
];

export type Shot = { src: string; alt: string; w: number; h: number };

export type Work = {
  id: string;
  company: string;
  role: string;
  period: string;
  start: string; // ISO month, drives timelines
  end: string | null;
  mode: string;
  summary: string;
  points: string[];
  stack: string[];
  link?: { label: string; href: string };
  shots?: Shot[];
  note?: string;
};

export const work: Work[] = [
  {
    // TODO(mehul): confirm exact title and start month
    id: "confido",
    company: "Confido Health",
    role: "Engineer",
    period: "2026 – Now",
    start: "2026-08",
    end: null,
    mode: "Bangalore",
    summary: "Building healthcare AI products.",
    points: [],
    stack: [],
  },
  {
    id: "klydo",
    company: "Klydo",
    role: "Product Engineer",
    period: "Oct 2025 – Jul 2026",
    start: "2025-10",
    end: "2026-07",
    mode: "Bangalore · Intern to full-time",
    summary:
      "Owned end-to-end product systems for a 100K+ install fashion-commerce app: a server-driven UI framework, full-stack features, and the entire release train.",
    points: [
      "Architected a server-driven UI framework in Flutter (STAC) that renders order, cart, search and feed screens from backend JSON. Layout and campaign changes went from weeks to hours, with no app-store release.",
      "Shipped 5+ full-stack features across backend, admin console and Flutter: config-driven category navigation, a spoof-resistant analytics proxy with per-user auth tokens, recommendation rails, and audience-targeted campaigns.",
      "Owned the release train: Shorebird code-push and a GitHub Actions pipeline across 50+ production releases, with OTA hotfixes that skip store review.",
    ],
    stack: ["Flutter", "STAC", "Shorebird", "GitHub Actions", "Mixpanel"],
    link: { label: "Read the case study", href: "https://klydo.mehuldadlani.dev" },
    shots: [
      { src: "/work/klydo-feed.webp", alt: "Klydo home feed rendered from server-driven UI", w: 834, h: 1804 },
      { src: "/work/klydo-shop.webp", alt: "Klydo shop screen with category rails", w: 834, h: 1804 },
      { src: "/work/klydo-search.webp", alt: "Klydo search with promoted results", w: 834, h: 1804 },
    ],
    note: "Klydo paused its consumer app in July 2026. The retrospective tells the full story.",
  },
  {
    id: "avex",
    company: "Avex",
    role: "Software Development Engineer",
    period: "Jun 2024 – Jul 2025",
    start: "2024-06",
    end: "2025-07",
    mode: "Remote · Intern to full-time",
    summary: "Decentralized identity and real-time data for a DeFi mobile app.",
    points: [
      "Integrated decentralized identity (DID) into the Flutter app so users could manage 5+ asset types securely.",
      "Wired GraphQL into core Flutter libraries and brought key screens under two seconds to load.",
    ],
    stack: ["Flutter", "Dart", "GraphQL", "DID", "DeFi"],
  },
  {
    id: "goglobally",
    company: "GoGlobally",
    role: "Flutter Developer",
    period: "Aug – Dec 2023",
    start: "2023-08",
    end: "2023-12",
    mode: "Remote · Internship",
    summary: "Built 10+ features for Soul, an AI mood-analysis app, with Firebase auth and messaging.",
    points: [],
    stack: ["Flutter", "Firebase"],
  },
];

export type Project = {
  id: string;
  name: string;
  kind: string;
  year: string;
  status: "live" | "released" | "in progress";
  pitch: string;
  constraint: string; // why it was hard
  stats: { value: string; label: string }[];
  stack: string[];
  links: { label: string; href: string }[];
  shots: Shot[];
};

export const projects: Project[] = [
  {
    id: "openarc",
    name: "OpenArc",
    kind: "macOS browser",
    year: "2026",
    status: "released",
    pitch: "The Arc workflow, rebuilt as a native Mac app: sidebar tabs, Spaces, the Command Bar, Peek, split view and auto-archive.",
    constraint:
      "A browser is mostly behaviour, so every behaviour lives in a plain Swift library with no UI and no engine, tested without a window. WebKit ships by default; Chromium sits behind the same engine protocol for Chrome extensions.",
    stats: [
      { value: "319", label: "Arc behaviours built" },
      { value: "2,600+", label: "tests" },
    ],
    stack: ["Swift 6", "SwiftUI", "AppKit", "WebKit", "Chromium"],
    links: [],
    shots: [
      { src: "/work/openarc-hero-dark.jpg", alt: "OpenArc with Favorites, pinned tabs and Today tabs in the sidebar", w: 1600, h: 1025 },
      { src: "/work/openarc-cmdbar-dark.jpg", alt: "OpenArc Command Bar ranking tabs, history and commands", w: 1600, h: 1025 },
      { src: "/work/openarc-split-dark.jpg", alt: "OpenArc split view with two panes", w: 1600, h: 1025 },
    ],
  },
  {
    id: "notch",
    name: "notch",
    kind: "Flutter plugin",
    year: "2026",
    status: "live",
    pitch: "Finds the phone's camera cutout — notch, hole-punch or Dynamic Island — and turns it into the origin for overlays and animations.",
    constraint:
      "Every OEM reports cutouts differently. notch uses the exact platform path on Android 12+, derives a capsule, oval or rounded rect everywhere else, and stays reactive to rotation, with no dependencies beyond the Flutter SDK.",
    stats: [
      { value: "1.0", label: "on pub.dev" },
      { value: "0", label: "dependencies" },
    ],
    stack: ["Flutter", "Dart", "Kotlin", "Swift"],
    links: [
      { label: "pub.dev", href: "https://pub.dev/packages/notch" },
      { label: "GitHub", href: "https://github.com/mehuldadlani/notch" },
    ],
    shots: [],
  },
  {
    id: "applyos",
    name: "ApplyOS",
    kind: "Agent tooling",
    year: "2026",
    status: "in progress",
    pitch: "A self-hosted job-search copilot you plug into your own AI agent. It finds roles, runs them past a panel of adversarial hiring personas, and hands you a reviewed shortlist each morning.",
    constraint:
      "Human in the loop by design: it never auto-applies. The Kotlin/Ktor backend for auth, profiles, the review queue and agent-run logging is built and covered by 51 tests.",
    stats: [{ value: "51", label: "backend tests" }],
    stack: ["Kotlin", "Ktor", "PostgreSQL", "Next.js"],
    links: [],
    shots: [],
  },
];

export type Award = { place: string; prize?: string; event: string; note?: string };

export const awards: Award[] = [
  { place: "1st", prize: "$1,000", event: "Unfold 2023", note: "by CoinDCX" },
  { place: "Winner", prize: "$500", event: "ETHIndia", note: "Quantitative Voting" },
  { place: "Winner", prize: "$500", event: "Mozo Hack" },
  { place: "3rd", event: "5ireChain", note: "Router track" },
  { place: "2nd", event: "Cyber Delta CTF", note: "Capture the flag" },
];

export const education = {
  school: "SRM University",
  degree: "B.Tech, Computer Science (Cyber Security)",
  period: "2021 – 2025",
};

/* `proof` is one sentence per group, restating facts from `work`,
   `projects`, `awards` and `education` above. Keep it that way. */
export const stack: { group: string; proof: string; items: string[] }[] = [
  {
    group: "Mobile",
    proof:
      "Took a Flutter commerce app to 100K+ installs and 50+ production releases, on a server-driven UI that renders screens from backend JSON.",
    items: ["Flutter", "Dart", "Riverpod", "STAC (SDUI)", "Shorebird"],
  },
  {
    group: "Native",
    proof: "OpenArc, a native Mac browser: 319 Arc behaviours built and 2,600+ tests behind them.",
    items: ["Swift 6", "SwiftUI", "AppKit"],
  },
  {
    group: "Backend",
    proof:
      "Shipped 5+ full-stack features at Klydo across backend, admin console and app. ApplyOS runs on a Kotlin/Ktor backend covered by 51 tests.",
    items: ["Kotlin / Ktor", "FastAPI", "Node", "PostgreSQL", "GraphQL"],
  },
  {
    group: "Web3 & security",
    proof:
      "Decentralized identity in a DeFi app at Avex, a Cyber Security degree, and five hackathon and CTF podiums.",
    items: ["Solidity", "DID", "Cryptography", "AppSec"],
  },
];

/* ------------------------------------------------------------------
   Off the clock: the hand-set channels of the "Right now" panel
   (components/live.tsx).

   TODO(mehul): fill these in. Every field is empty on purpose and an
   empty field renders nothing, so the panel only ever shows what you
   typed here. Nothing below is guessed for you.

   - onRepeat  songs you have on repeat. Only shown when Last.fm is not
               connected (LASTFM_API_KEY + LASTFM_USER, see .env.example).
               e.g. [{ track: "Song title", artist: "Artist" }]
   - reading   the book or paper you are on, e.g. "Title, Author"
   - places    cities in order, last one is where you are now. They are
               written as a route and pinned on a dot-matrix map of India.
               A plain name works for the cities listed in lib/atlas.ts;
               anywhere else: { name: "Hampi", lat: 15.3, lon: 76.5 }
   - rig       hardware by group, e.g.
               [{ group: "Compute", items: [{ label: "Laptop", value: "..." }] }]
   - hobbies   short words, one switch each, e.g. ["Chess", "Running"]
------------------------------------------------------------------ */
export type OffClock = {
  onRepeat: { track: string; artist: string }[];
  reading?: string;
  places: (string | { name: string; lat: number; lon: number })[];
  rig: { group: string; items: { label: string; value: string }[] }[];
  hobbies: string[];
};

export const offClock: OffClock = {
  onRepeat: [],
  reading: undefined,
  places: [],
  rig: [],
  hobbies: [],
};

export const currentYear = new Date().getFullYear();
