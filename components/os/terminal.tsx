"use client";

import { useEffect, useRef, useState } from "react";
import { awards, profile, projects, work } from "@/lib/content";
import { setPref, useOs } from "./os-context";
import type { Env, Result } from "./shell";

type Line = { id: number; prompt?: string; cmd?: string; out?: React.ReactNode };

const prompt = (cwd: string[]) => `mehul@mehulos ${["~", ...cwd].join("/")} %`;

/* The server-rendered transcript: what the Terminal says with JS off. The
   shell itself (components/os/shell.ts) loads on first use. */
const whoami = `${profile.name}. ${profile.role}, ${profile.location}. Now at ${profile.current}.`;
const lsProjects = projects.map((p) => `${p.id}/`).join("   ");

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

export function Terminal() {
  const os = useOs();
  const [lines, setLines] = useState<Line[]>([
    { id: 0, out: "MehulOS 26 (Bangalore build). Type help if you get lost." },
    { id: 1, prompt: prompt([]), cmd: "whoami", out: whoami },
    { id: 2, prompt: prompt([]), cmd: "ls projects", out: lsProjects },
    { id: 3, prompt: prompt([]), cmd: "cat resume.pdf", out: <Resume /> },
  ]);
  const [value, setValue] = useState("");
  const [cwd, setCwd] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const env = useRef<Env>({ cwd: [], history: [], live: os.live });
  const shell = useRef<Promise<typeof import("./shell")> | null>(null);
  const next = useRef(4);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const load = () => (shell.current ??= import("./shell"));

  useEffect(() => {
    const el = log.current?.closest(".win-body");
    if (el && next.current > 4) el.scrollTop = el.scrollHeight;
  }, [lines]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  const print = (line: Omit<Line, "id">) => setLines((l) => [...l.slice(-60), { id: next.current++, ...line }]);

  const apply = (r: Result) => {
    const fx = r.effect;
    if (!fx) return;
    later(() => {
      if ("open" in fx) os.open(fx.open);
      else if ("url" in fx) window.open(fx.url, "_blank", "noopener,noreferrer");
      else if ("overlay" in fx) os.setOverlay(fx.overlay);
      else if ("theme" in fx) setPref("theme", fx.theme, "auto");
      else os.close("terminal");
    }, r.delay ?? 0);
  };

  const submit = async (raw: string) => {
    const at = prompt(env.current.cwd);
    const { run } = await load();
    const r = run(raw, env.current);
    if (raw.trim()) env.current.history = [raw.trim(), ...env.current.history].slice(0, 30);
    setCwd(env.current.cwd);
    if (r.clear) setLines([]);
    else
      print({
        prompt: at,
        cmd: raw.trim(),
        out:
          r.out || r.link ? (
            <>
              {r.out}
              {r.link && (
                <>
                  {r.out ? "\n" : ""}
                  <a href={r.link.href} target="_blank" rel="noreferrer">
                    {r.link.label}
                  </a>
                </>
              )}
            </>
          ) : null,
      });
    r.steps?.forEach((s) => later(() => print({ out: s.out }), s.ms));
    apply(r);
  };

  const tab = async () => {
    const { complete } = await load();
    const c = complete(value, env.current);
    setValue(c.value);
    if (c.options) print({ prompt: prompt(env.current.cwd), cmd: value, out: c.options.join("   ") });
  };

  const hist = env.current.history;

  return (
    <div
      className="term"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a") && !window.getSelection()?.toString()) input.current?.focus({ preventScroll: true });
      }}
    >
      <div ref={log} className="term-log" role="log" aria-live="polite">
        {lines.map((l) => (
          <div key={l.id} className="term-line">
            {l.cmd !== undefined && (
              <p>
                <span className="term-prompt">{l.prompt}</span> {l.cmd}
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
          setHi(-1);
          setValue("");
          void submit(value);
        }}
      >
        <label htmlFor="term-input" className="term-prompt">
          {prompt(cwd)}
        </label>
        <input
          ref={input}
          id="term-input"
          data-autofocus
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => void load()}
          onKeyDown={(e) => {
            if (e.key === "Tab" && !e.shiftKey && value.trim()) {
              // an empty prompt lets Tab leave the field, so keyboard users are never trapped
              e.preventDefault();
              void tab();
            } else if (e.key === "ArrowUp" && hist.length) {
              e.preventDefault();
              const n = Math.min(hi + 1, hist.length - 1);
              setHi(n);
              setValue(hist[n]);
            } else if (e.key === "ArrowDown" && hi >= 0) {
              e.preventDefault();
              const n = hi - 1;
              setHi(n);
              setValue(n < 0 ? "" : hist[n]);
            } else if (e.key === "l" && e.ctrlKey) {
              e.preventDefault();
              setLines([]);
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
        Try <kbd>git log</kbd>, <kbd>npm test</kbd> or <kbd>sudo hire mehul</kbd>. <kbd>Tab</kbd> completes.
      </p>
    </div>
  );
}
