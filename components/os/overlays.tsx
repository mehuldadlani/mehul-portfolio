"use client";

/* Spotlight, the screen saver and the kernel panic. One lazy chunk, loaded
   the first time any of them is needed. Each is a native modal <dialog>, so
   focus is trapped, the desktop behind is inert and Esc always gets out. */
import { useEffect, useMemo, useRef, useState } from "react";
import { awards, profile, projects, receipts, stack, work } from "@/lib/content";
import { AppIcon, Glyph, type AppId } from "./icons";
import { APPS, setPref, sfx, useOs, type Overlay } from "./os-context";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useModal(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  // ignore the close event from a dev-mode effect replay that reopened it
  return { ref, onClose: () => !ref.current?.open && onClose() };
}

/* -------------------------------------------------------------- Spotlight */

type Item = { id: string; group: string; title: string; sub?: string; words?: string; run: () => void };

function Spotlight({ onClose }: { onClose: () => void }) {
  const os = useOs();
  const modal = useModal(onClose);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);

  const items = useMemo<Item[]>(() => {
    const app = (id: AppId) => () => os.open(id);
    const ext = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer");
    const project = (id: string) => () => {
      os.open("projects");
      window.dispatchEvent(new CustomEvent("mos:project", { detail: id }));
    };
    return [
      ...(Object.keys(APPS) as AppId[]).map((id) => ({ id: `app-${id}`, group: "App", title: APPS[id].title, words: APPS[id].label, run: app(id) })),
      { id: "l-cv", group: "Link", title: "Résumé", sub: profile.cv.replace("https://", ""), words: "cv resume pdf hire", run: ext(profile.cv) },
      { id: "l-mail", group: "Link", title: `Email ${profile.first}`, sub: profile.email, words: "contact mail hire", run: app("mail") },
      { id: "l-gh", group: "Link", title: "GitHub", sub: `@${profile.githubHandle}`, words: "code repos", run: ext(profile.github) },
      { id: "l-in", group: "Link", title: "LinkedIn", sub: "Profile", words: "contact", run: ext(profile.linkedin) },
      ...work.map((w) => ({
        id: `w-${w.id}`,
        group: "Experience",
        title: w.company,
        sub: w.end === null ? "2026 – now" : `${w.role}, ${w.period}`,
        words: w.end === null ? "current now" : `${w.summary} ${w.points.join(" ")} ${w.stack.join(" ")}`,
        run: app("experience"),
      })),
      ...projects.map((p) => ({
        id: `p-${p.id}`,
        group: "Project",
        title: p.name,
        sub: `${p.kind}, ${p.year}`,
        words: `${p.pitch} ${p.constraint} ${p.stack.join(" ")}`,
        run: project(p.id),
      })),
      { id: "p-klydo", group: "Project", title: "Klydo screenshots", sub: "Photos", words: "klydo app flutter commerce", run: app("photos") },
      ...receipts.map((r) => ({
        id: `r-${r.value}`,
        group: "Receipt",
        title: `${r.value} ${r.label}`,
        words: "numbers proof metrics",
        run: r.href?.startsWith("http") ? ext(r.href) : app(r.href === "#awards" ? "awards" : "projects"),
      })),
      ...awards.map((a) => ({
        id: `a-${a.event}`,
        group: "Award",
        title: a.event,
        sub: [/^\d/.test(a.place) ? `${a.place} place` : a.place, a.prize].filter(Boolean).join(", "),
        words: `${a.note ?? ""} hackathon`,
        run: app("awards"),
      })),
      ...stack.flatMap((g) => g.items.map((s) => ({ id: `s-${s}`, group: "Skill", title: s, sub: g.group, run: app("experience") }))),
      ...(["dark", "light", "auto"] as const).map((t) => ({
        id: `c-${t}`,
        group: "Command",
        title: `Appearance: ${t}`,
        words: "theme mode colour color",
        run: () => setPref("theme", t, "auto"),
      })),
      { id: "c-saver", group: "Command", title: "Start screen saver", words: "sleep idle", run: () => os.setOverlay("saver") },
      { id: "c-panic", group: "Command", title: "Kernel panic", sub: "Don't", words: "crash konami", run: () => os.setOverlay("panic") },
    ];
  }, [os]);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return items.filter((i) => i.group === "App" || i.group === "Link").slice(0, 8);
    return items
      .map((i) => {
        const title = i.title.toLowerCase();
        const hay = `${title} ${i.sub ?? ""} ${i.words ?? ""} ${i.group}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return null;
        return { i, score: title.startsWith(terms[0]) ? 0 : title.includes(terms[0]) ? 1 : 2 };
      })
      .filter((x) => x !== null)
      .sort((a, b) => a.score - b.score)
      .slice(0, 8)
      .map((x) => x.i);
  }, [q, items]);

  const pick = (i: Item | undefined) => {
    if (!i) return;
    // close first: the dialog hands focus back, then the window takes it
    os.setOverlay(null);
    setTimeout(i.run, 0);
  };
  const active = Math.min(at, results.length - 1);

  return (
    <dialog {...modal} className="spot" aria-label="Spotlight search" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="spot-box">
        <div className="spot-field">
          <Glyph name="search" size={18} />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="spot-list"
            aria-activedescendant={results[active] ? `spot-${results[active].id}` : undefined}
            aria-label="Search MehulOS"
            placeholder="Search work, projects, skills, commands…"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAt(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const n = results.length || 1;
                setAt((active + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
              } else if (e.key === "Enter") {
                e.preventDefault();
                pick(results[active]);
              }
            }}
          />
          <kbd>esc</kbd>
        </div>
        <ul id="spot-list" role="listbox" aria-label="Results" className="spot-list" data-lenis-prevent>
          {results.map((r, i) => (
            <li
              key={r.id}
              id={`spot-${r.id}`}
              role="option"
              aria-selected={i === active}
              onPointerMove={() => i !== active && setAt(i)}
              onClick={() => pick(r)}
            >
              <span className="spot-title">{r.title}</span>
              {r.sub && <span className="spot-sub">{r.sub}</span>}
              <span className="spot-group">{r.group}</span>
            </li>
          ))}
        </ul>
        <p className="spot-empty" role="status">
          {results.length === 0 ? `Nothing for “${q}”. It may be under NDA, or not exist.` : ""}
        </p>
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------ Screen saver */

function Saver({ onClose }: { onClose: () => void }) {
  const modal = useModal(onClose);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
    tick();
    const t = setInterval(tick, 10_000);
    // any input wakes it; small mouse jitters right after it starts don't
    let origin: { x: number; y: number } | null = null;
    const move = (e: PointerEvent) => {
      origin ??= { x: e.clientX, y: e.clientY };
      if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8) onClose();
    };
    const wake = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake, true);
    window.addEventListener("wheel", onClose, { passive: true });
    return () => {
      clearInterval(t);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake, true);
      window.removeEventListener("wheel", onClose);
    };
  }, [onClose]);

  return (
    <dialog {...modal} className="saver" aria-label="Screen saver. Press any key to wake.">
      <div className="saver-x" aria-hidden="true">
        <div className="saver-y">
          <AppIcon id="about" />
        </div>
      </div>
      <div className="saver-text">
        <p className="saver-time">
          <time>{time}</time> <span>IST</span>
        </p>
        <p>{profile.status}. The screen is resting; the builds are not.</p>
        <p className="saver-hint">Move the mouse or press any key to wake.</p>
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------ Kernel panic */

const stat = (i: number) => `${receipts[i].value} ${receipts[i].label}`;
const RECOVERY = [
  ["ok", `${stat(0)}: all present`],
  ["ok", `${stat(1)}: still shipped`],
  ["ok", `${stat(2)}: passing`],
  ["ok", `${stat(3)}: still on the shelf`],
  ["!!", "Coffee: 9%. Unrecoverable."],
] as const;

function Panic({ onClose }: { onClose: () => void }) {
  const modal = useModal(onClose);
  const [n, setN] = useState(0);
  const done = n >= RECOVERY.length;

  useEffect(() => {
    sfx("panic");
    if (reduced()) {
      setN(RECOVERY.length);
      return;
    }
    const t = setInterval(() => setN((v) => Math.min(v + 1, RECOVERY.length)), 420);
    return () => clearInterval(t);
  }, []);

  return (
    <dialog {...modal} className="panic" aria-labelledby="panic-h">
      <div className="panic-in">
        <h2 id="panic-h">MehulOS 26 quit unexpectedly.</h2>
        <pre>{`panic(cpu 0): cheat code entered on a portfolio
backtrace: up up down down left right left right b a
last words: "it works on my machine"`}</pre>
        <p className="panic-step">Running recovery…</p>
        <ul aria-live="polite">
          {RECOVERY.slice(0, n).map(([flag, text]) => (
            <li key={text}>
              <span data-flag={flag}>[ {flag} ]</span> {text}
            </li>
          ))}
        </ul>
        {done && <p className="panic-step">Nothing of value was lost. The résumé is intact.</p>}
        <form method="dialog">
          <button type="submit" className="btn" autoFocus>
            {done ? "Restart MehulOS" : "Skip recovery"}
          </button>
        </form>
      </div>
    </dialog>
  );
}

export default function Overlays({ kind, onClose }: { kind: Overlay; onClose: () => void }) {
  if (kind === "spotlight") return <Spotlight onClose={onClose} />;
  if (kind === "saver") return <Saver onClose={onClose} />;
  return <Panic onClose={onClose} />;
}
