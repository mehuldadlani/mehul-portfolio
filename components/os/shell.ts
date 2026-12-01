/* The Terminal's shell. Loaded on first use (dynamic import), so none of this
   is in the first-load bundle. Every fact printed comes from lib/content.ts. */
import { awards, education, profile, projects, stack, work } from "@/lib/content";
import type { Live } from "@/lib/live";
import type { AppId } from "./icons";
import { APPS, type Overlay } from "./os-context";

export type Effect =
  | { open: AppId }
  | { url: string }
  | { overlay: Overlay }
  | { theme: "auto" | "light" | "dark" }
  | { close: true };

export type Result = {
  out?: string;
  link?: { label: string; href: string };
  clear?: boolean;
  effect?: Effect;
  /** ms before the effect runs, so the output is read first */
  delay?: number;
  /** extra lines printed one after another */
  steps?: { out: string; ms: number }[];
};

export type Env = { cwd: string[]; history: string[]; live: Live };

/* ------------------------------------------------------------ file system */

type Dir = { [name: string]: Dir | string };

const period = (w: (typeof work)[number]) => (w.end === null ? "2026 – now" : w.period);

const jobFile = (w: (typeof work)[number]) =>
  w.end === null
    ? `${w.company}\n2026 – now, Bangalore\n\nProcess is in use, so the logs stay closed for now.`
    : [`${w.company}`, `${w.role}, ${period(w)}`, "", w.summary, ...w.points.map((p) => `\n- ${p}`), w.stack.length ? `\nStack: ${w.stack.join(", ")}` : ""].join("\n");

const projectFile = (p: (typeof projects)[number]) =>
  [
    `# ${p.name}`,
    `${p.kind}, ${p.year}, ${p.status}`,
    "",
    p.pitch,
    "",
    `Why it was hard: ${p.constraint}`,
    "",
    ...p.stats.map((s) => `${s.value} ${s.label}`),
    `Built with ${p.stack.join(", ")}`,
    p.links.length ? p.links.map((l) => `${l.label}: ${l.href}`).join("\n") : "Private repository.",
  ].join("\n");

const resume = [
  `${profile.name}, ${profile.role}`,
  ...work.map((w) => `  ${period(w).padEnd(20)} ${w.company}`),
  `  ${awards.length} hackathon and CTF podiums`,
  `  ${education.degree}, ${education.school}, ${education.period}`,
  `Full version: ${profile.cv.replace("https://", "")} (or: open resume)`,
].join("\n");

const FS: Dir = {
  "about.txt": `${profile.name}\n${profile.role} at ${profile.current}, ${profile.location}\n\n${profile.bio}`,
  "resume.pdf": resume,
  "awards.txt": awards.map((a) => `${a.place.padEnd(7)} ${a.event}${a.note ? ` (${a.note})` : ""}${a.prize ? `  ${a.prize}` : ""}`).join("\n"),
  "contact.txt": `${profile.email}\n${profile.github}\n${profile.linkedin}\n\nOr: sudo hire mehul`,
  "stack.txt": stack.map((g) => `${g.group.padEnd(16)} ${g.items.join(", ")}`).join("\n"),
  projects: Object.fromEntries(projects.map((p) => [p.id, { "README.md": projectFile(p) }])),
  work: Object.fromEntries(work.map((w) => [`${w.id}.md`, jobFile(w)])),
};

const isDir = (n: Dir | string | undefined): n is Dir => typeof n === "object";

function resolve(cwd: string[], path: string): { node: Dir | string | undefined; parts: string[] } {
  const parts = path.startsWith("~") || path.startsWith("/") ? [] : [...cwd];
  for (const seg of path.replace(/^~/, "").split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  let node: Dir | string | undefined = FS;
  for (const seg of parts) {
    if (!isDir(node)) return { node: undefined, parts };
    // names are forgiving about case, like the real default file system
    const key: string | undefined = Object.keys(node).find((k) => k.toLowerCase() === seg.toLowerCase());
    node = key ? node[key] : undefined;
  }
  return { node, parts };
}

const list = (dir: Dir) =>
  Object.keys(dir)
    .map((k) => (isDir(dir[k]) ? `${k}/` : k))
    .join("   ");

/* --------------------------------------------------------------- commands */

const COMMANDS = [
  "help", "ls", "cd", "pwd", "cat", "open", "whoami", "date", "git", "npm", "sudo", "history",
  "neofetch", "top", "theme", "screensaver", "search", "echo", "clear", "exit",
];
const OPEN_EXTRA: Record<string, string> = {
  resume: profile.cv,
  cv: profile.cv,
  github: profile.github,
  linkedin: profile.linkedin,
  klydo: "https://klydo.mehuldadlani.dev",
  notch: "https://pub.dev/packages/notch",
};
const appNames = () => [...(Object.keys(APPS) as AppId[]).map((k) => APPS[k].label.toLowerCase()), ...Object.keys(OPEN_EXTRA)];

const HELP = `Files      ls, cd, pwd, cat <file>       try: cat about.txt
Apps       open <app | resume | github>  try: open projects
History    git log, git status, history
Checks     npm test, whoami, date, neofetch, top
System     theme <dark|light|auto>, screensaver, search, clear, exit
Hiring     sudo hire mehul

Tab completes commands and paths. Up and Down walk the history.`;

/* short stable fake hash, so the log looks the same every time */
function sha(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function gitLog(oneline: boolean) {
  return work
    .map((w, i) => {
      const head = i === 0 ? " (HEAD -> main)" : "";
      const subject = w.end === null ? `Join ${w.company}` : `${w.company}: ${w.role}`;
      if (oneline) return `${sha(w.id)}${head} ${subject}`;
      const body = w.end === null ? "    Work in progress. Not pushed yet." : `    ${w.summary}`;
      return `commit ${sha(w.id)}${head}\nAuthor: ${profile.name}\nDate:   ${period(w)}\n\n    ${subject}\n${body}`;
    })
    .join(oneline ? "\n" : "\n\n");
}

function npmTest(): Result {
  const stat = (id: string, label: string) => projects.find((p) => p.id === id)?.stats.find((s) => s.label === label)?.value;
  return {
    out: "> mehulos@26.12 test\n> run every suite that has a number in lib/content.ts",
    steps: [
      { out: ` PASS  OpenArc   ${stat("openarc", "tests")} tests, no window opened`, ms: 500 },
      { out: ` PASS  ApplyOS   ${stat("applyos", "backend tests")} backend tests`, ms: 900 },
      { out: "\nSuites: 2 passed, 2 total\nTime:   quicker than app-store review", ms: 1250 },
    ],
  };
}

function neofetch(live: Live) {
  const art = ["█▙   ▟█", "█▜▙ ▟▛█", "█ ▜█▛ █", "█  ▀  █", "█     █"];
  const info = [
    `${profile.first.toLowerCase()}@mehulos`,
    `OS      MehulOS 26.12, Bangalore build`,
    `Role    ${profile.role} at ${profile.current}`,
    `Uptime  ${work.length} employers, ${awards.length} podiums`,
    `Shell   ${stack[0].items.slice(0, 2).join(" + ")}, ${stack[1].items[0]}`,
    live.notch ? `Pkg     notch ${live.notch.version} on pub.dev` : `Pkg     notch on pub.dev`,
  ];
  return info.map((line, i) => `${(art[i] ?? "").padEnd(10)}${line}`).join("\n");
}

export function run(raw: string, env: Env): Result {
  const cmd = raw.trim().replace(/\s+/g, " ");
  const [name = "", ...args] = cmd.split(" ");
  const c = cmd.toLowerCase();
  const arg = args.join(" ");

  switch (name.toLowerCase()) {
    case "":
      return {};
    case "help":
    case "?":
      return { out: HELP };
    case "whoami":
      return { out: `${profile.name}. ${profile.role}, ${profile.location}. Now at ${profile.current}.` };
    case "pwd":
      return { out: ["/Users/mehul", ...env.cwd].join("/") };
    case "date":
      return { out: new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date()) + " IST" };
    case "echo":
      return { out: arg };
    case "clear":
      return { clear: true };
    case "history":
      return { out: [...env.history].reverse().map((h, i) => `${String(i + 1).padStart(3)}  ${h}`).join("\n") || "No history yet." };
    case "exit":
    case "logout":
      return { out: "Saving session… done. Thanks for stopping by.", effect: { close: true }, delay: 600 };

    case "ls": {
      const path = args.filter((a) => !a.startsWith("-"))[0] ?? ".";
      const { node } = resolve(env.cwd, path);
      if (node === undefined) return { out: `ls: ${path}: No such file or directory` };
      return { out: isDir(node) ? list(node) : path };
    }
    case "cd": {
      const { node, parts } = resolve(env.cwd, arg || "~");
      if (node === undefined) return { out: `cd: no such directory: ${arg}` };
      if (!isDir(node)) return { out: `cd: not a directory: ${arg}. Try: cat ${arg}` };
      env.cwd = parts.map((p) => p.toLowerCase());
      return {};
    }
    case "cat": {
      if (!arg) return { out: "cat: which file? Try: cat about.txt" };
      // old habits: `cat resume` and `cat openarc` still work
      const { node } =
        [arg, `${arg}.pdf`, `${arg}.txt`, `projects/${arg}/README.md`, `~/projects/${arg}/README.md`, `work/${arg}.md`]
          .map((p) => resolve(env.cwd, p))
          .find((r) => typeof r.node === "string") ?? resolve(env.cwd, arg);
      if (node === undefined) return { out: `cat: ${arg}: No such file or directory` };
      if (isDir(node)) return { out: `cat: ${arg}: Is a directory. It contains: ${list(node)}` };
      return { out: node };
    }
    case "open": {
      const target = arg.toLowerCase().replace(/\.pdf$/, "");
      const id = (Object.keys(APPS) as AppId[]).find((k) => k === target || APPS[k].label.toLowerCase() === target);
      if (id) return { out: `Opening ${APPS[id].label}…`, effect: { open: id }, delay: 250 };
      if (OPEN_EXTRA[target]) return { out: `Opening ${OPEN_EXTRA[target].replace("https://", "")} in a new tab…`, effect: { url: OPEN_EXTRA[target] }, delay: 350 };
      return { out: `open: nothing called "${arg}". Try: ${appNames().join(", ")}` };
    }
    case "git": {
      if (args[0] === "log") return { out: gitLog(args.includes("--oneline")) };
      if (args[0] === "status") return { out: `On branch main\nYour career is up to date with 'origin/${work[0].id}'.\n\nnothing to commit, working tree clean` };
      if (args[0] === "blame") return { out: "It was DNS." };
      if (args[0] === "push")
        return env.live.push
          ? { out: `Everything up-to-date. Last public push: ${env.live.push.repo}, ${env.live.push.at}.`, link: { label: "See it on GitHub", href: env.live.push.url } }
          : { out: "Everything up-to-date." };
      return { out: "usage: git log [--oneline] | git status | git blame | git push" };
    }
    case "npm":
    case "pnpm":
    case "yarn":
      if (args[0] === "test" || args[0] === "t") return npmTest();
      if (args[0] === "install" || args[0] === "i") return { out: "added 0 packages. notch ships with zero dependencies; the habit stuck." };
      return { out: `usage: ${name} test` };
    case "sudo": {
      if (/^sudo hire[- ]?(me|mehul)\b/.test(c))
        return {
          out: "[sudo] password for recruiter: ••••••••\nAccess granted. You clearly have taste.\nOpening Mail so you can make it official…",
          effect: { open: "mail" },
          delay: 900,
        };
      if (/^sudo rm -rf \/?\*?$/.test(c)) return { out: "Deleting /… that was load-bearing.", effect: { overlay: "panic" }, delay: 700 };
      return { out: "recruiter is not in the sudoers file. This incident will be reported. (Try: sudo hire mehul)" };
    }
    case "rm":
      return { out: "rm: refusing to delete 50+ production releases. Nice try." };
    case "vim":
    case "vi":
    case "emacs":
    case "nano":
      return { out: "Not opening that. You'd never get out, and you have candidates to review." };
    case "neofetch":
    case "uname":
      return { out: name === "uname" ? "MehulOS 26.12 Bangalore build" : neofetch(env.live) };
    case "top":
    case "htop":
    case "ps":
      return { out: "Opening Activity Monitor…", effect: { open: "activity" }, delay: 250 };
    case "theme":
      if (arg === "dark" || arg === "light" || arg === "auto") return { out: `Appearance: ${arg}.`, effect: { theme: arg } };
      return { out: "usage: theme <dark|light|auto>" };
    case "screensaver":
      return { out: "Sleeping. Any key wakes it.", effect: { overlay: "saver" }, delay: 500 };
    case "search":
    case "spotlight":
      return { effect: { overlay: "spotlight" } };
    case "man":
      return { out: "No manual entry. Try: help" };
    default:
      return { out: `zsh: command not found: ${name}. Type help for the short list.` };
  }
}

/* ------------------------------------------------------------- completion */

const common = (words: string[]) => {
  let p = words[0] ?? "";
  for (const w of words) while (!w.startsWith(p)) p = p.slice(0, -1);
  return p;
};

/** Tab: returns the completed input, plus the candidates when it is ambiguous. */
export function complete(value: string, env: Env): { value: string; options?: string[] } {
  const tokens = value.split(" ");
  const last = tokens[tokens.length - 1];
  const head = tokens.slice(0, -1);
  let pool: string[];
  let prefix = "";
  let needle = last.toLowerCase();

  if (head.length === 0) pool = COMMANDS;
  else if (head[0] === "open") pool = appNames();
  else if (head[0] === "git") pool = ["log", "status", "blame", "push"];
  else if (head[0] === "npm") pool = ["test"];
  else if (head[0] === "sudo") pool = ["hire mehul"];
  else if (head[0] === "theme") pool = ["dark", "light", "auto"];
  else {
    const cut = last.lastIndexOf("/") + 1;
    prefix = last.slice(0, cut);
    needle = last.slice(cut).toLowerCase();
    const { node } = resolve(env.cwd, prefix || ".");
    pool = isDir(node) ? Object.keys(node).map((k) => (isDir(node[k]) ? `${k}/` : k)) : [];
    if (head[0] === "cd") pool = pool.filter((k) => k.endsWith("/"));
  }

  const hits = pool.filter((w) => w.toLowerCase().startsWith(needle));
  if (hits.length === 0) return { value };
  const done = hits.length === 1 ? hits[0] : common(hits.map((h) => h.toLowerCase())) || last.slice(prefix.length);
  const next = [...head, prefix + (hits.length === 1 ? done : hits[0].slice(0, done.length))].join(" ");
  return { value: hits.length === 1 && !done.endsWith("/") ? `${next} ` : next, options: hits.length > 1 ? hits : undefined };
}
