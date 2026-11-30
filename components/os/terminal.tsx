"use client";

import { useEffect, useRef, useState } from "react";
import { awards, profile, projects, work } from "@/lib/content";
import type { AppId } from "./icons";
import { APPS, useOs } from "./os-context";

type Line = { id: number; cmd?: string; out?: React.ReactNode };

const PROMPT = "mehul@mehulos ~ %";

const whoami = `${profile.name}. ${profile.role}, ${profile.location}. Now at ${profile.current}.`;
const lsProjects = projects.map((p) => `${p.name}/`).join("   ");

function Resume() {
  return (
    <>
      {profile.name}, {profile.role}
      {"\n"}
      {work.map((w) => `  ${(w.end === null ? "2026 – now" : w.period).padEnd(20)} ${w.company}`).join("\n")}
      {"\n"}
      {`  ${awards.length} hackathon and CTF podiums`}
      {"\n"}Full version:{" "}
      <a href={profile.cv} target="_blank" rel="noreferrer">
        {profile.cv.replace("https://", "")}
      </a>
    </>
  );
}

const HELP = `Commands: whoami, ls projects, cat resume, open <app>, sudo hire-me, clear, exit`;

export function Terminal() {
  const os = useOs();
  const [lines, setLines] = useState<Line[]>([
    { id: 0, out: "MehulOS 26 (Bangalore build). Type help if you get lost." },
    { id: 1, cmd: "whoami", out: whoami },
    { id: 2, cmd: "ls projects", out: lsProjects },
    { id: 3, cmd: "cat resume", out: <Resume /> },
  ]);
  const [value, setValue] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const next = useRef(4);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const el = log.current?.closest(".win-body");
    if (el && next.current > 4) el.scrollTop = el.scrollHeight;
  }, [lines]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const run = (raw: string) => {
    const cmd = raw.trim();
    const c = cmd.toLowerCase().replace(/\s+/g, " ");
    let out: React.ReactNode = null;

    if (c === "") out = null;
    else if (c === "help" || c === "?") out = HELP;
    else if (c === "whoami") out = whoami;
    else if (c === "ls") out = "projects/   awards/   resume";
    else if (c === "ls projects" || c === "ls projects/") out = lsProjects;
    else if (c === "ls awards" || c === "ls awards/")
      out = awards.map((a) => `${a.place.padEnd(7)} ${a.event}`).join("\n");
    else if (c === "cat resume" || c === "cat resume.pdf" || c === "cat cv") out = <Resume />;
    else if (c === "pwd") out = "/Users/mehul/bangalore";
    else if (c === "date")
      out = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date()) + " IST";
    else if (c === "clear") {
      setLines([]);
      return;
    } else if (c === "exit" || c === "logout") {
      out = "Saving session… done. Thanks for stopping by.";
      later(() => os.close("terminal"), 600);
    } else if (c === "sudo hire-me" || c === "sudo hire me") {
      out =
        "[sudo] password for recruiter: ••••••••\nAccess granted. You clearly have taste.\nOpening Mail so you can make it official…";
      later(() => os.open("mail"), 900);
    } else if (c.startsWith("sudo")) out = "recruiter is not in the sudoers file. This incident will be reported. (Try: sudo hire-me)";
    else if (c.startsWith("rm ")) out = "rm: refusing to delete 50+ production releases. Nice try.";
    else if (c === "vim" || c === "vi" || c === "emacs") out = "Not opening that. You'd never get out, and you have candidates to review.";
    else if (c === "git blame") out = "It was DNS.";
    else if (c.startsWith("open ")) {
      const target = c.slice(5).trim();
      const id = (Object.keys(APPS) as AppId[]).find((k) => k === target || APPS[k].label.toLowerCase() === target);
      if (id) {
        out = `Opening ${APPS[id].label}…`;
        later(() => os.open(id), 250);
      } else out = `open: no app called "${target}". Try: ${Object.values(APPS).map((a) => a.label.toLowerCase()).join(", ")}`;
    } else if (projects.some((p) => c === `cat ${p.id}` || c === `cd ${p.id}` || c === `cd projects/${p.id}`)) {
      out = projects.find((p) => c.endsWith(p.id))!.pitch;
    } else out = `zsh: command not found: ${cmd.split(" ")[0]}. Type help for the short list.`;

    setLines((l) => [...l.slice(-60), { id: next.current++, cmd, out }]);
  };

  return (
    <div className="term" onClick={(e) => {
      if (!(e.target as HTMLElement).closest("a") && !window.getSelection()?.toString()) input.current?.focus({ preventScroll: true });
    }}>
      <div ref={log} className="term-log" role="log" aria-live="polite">
        {lines.map((l) => (
          <div key={l.id} className="term-line">
            {l.cmd !== undefined && (
              <p>
                <span className="term-prompt">{PROMPT}</span> {l.cmd}
              </p>
            )}
            {l.out != null && <pre>{l.out}</pre>}
          </div>
        ))}
      </div>
      <form
        className="term-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) setHist((h) => [value, ...h].slice(0, 30));
          setHi(-1);
          run(value);
          setValue("");
        }}
      >
        <label htmlFor="term-input" className="term-prompt">
          {PROMPT}
        </label>
        <input
          ref={input}
          id="term-input"
          data-autofocus
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" && hist.length) {
              e.preventDefault();
              const n = Math.min(hi + 1, hist.length - 1);
              setHi(n);
              setValue(hist[n]);
            } else if (e.key === "ArrowDown" && hi >= 0) {
              e.preventDefault();
              const n = hi - 1;
              setHi(n);
              setValue(n < 0 ? "" : hist[n]);
            }
          }}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-describedby="term-hint"
        />
      </form>
      <p id="term-hint" className="term-hint">
        Try <kbd>sudo hire-me</kbd> or <kbd>help</kbd>.
      </p>
    </div>
  );
}
