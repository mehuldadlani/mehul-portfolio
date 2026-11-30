"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { awards, education, profile, projects, stack, work } from "@/lib/content";
import { Glyph } from "./icons";
import { OpenApp } from "./os-context";

const klydo = work.find((w) => w.id === "klydo")!;

function Ext({ href, className, children }: { href: string; className?: string; children: string }) {
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer" aria-label={`${children} (opens in a new tab)`}>
      {children}
      <Glyph name="ext" size={12} />
    </a>
  );
}

/* ------------------------------------------------------------------ About */

function Machine() {
  return (
    <svg viewBox="0 0 160 150" className="machine" role="img" aria-label="A small desktop computer running MehulOS">
      <defs>
        <clipPath id="machine-screen">
          <rect x="21" y="19" width="118" height="78" rx="5" />
        </clipPath>
      </defs>
      <path d="M62 108h36l5 26H57z" fill="var(--paper-2)" stroke="var(--edge)" strokeWidth="2" strokeLinejoin="round" />
      <rect x="40" y="133" width="80" height="9" rx="4.5" fill="var(--paper-2)" stroke="var(--edge)" strokeWidth="2" />
      <rect x="10" y="8" width="140" height="100" rx="12" fill="var(--paper-2)" stroke="var(--edge)" strokeWidth="2" />
      <g clipPath="url(#machine-screen)">
        <rect x="21" y="19" width="118" height="78" fill="var(--wall)" />
        <circle cx="139" cy="97" r="66" fill="var(--w1)" />
        <circle cx="139" cy="97" r="46" fill="var(--w2)" />
        <circle cx="139" cy="97" r="26" fill="var(--w3)" />
        <path d="M31 53V31l10 11 10-11v22" fill="none" stroke="var(--ink)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <rect x="21" y="19" width="118" height="78" rx="5" fill="none" stroke="var(--edge)" strokeWidth="2" />
    </svg>
  );
}

export function About() {
  return (
    <div className="about">
      <div className="about-side">
        <Machine />
        <p className="about-os">MehulOS 26</p>
        <p className="about-ver">Version 26.12, Bangalore build</p>
      </div>
      <div className="about-main">
        <h1 className="about-name">{profile.name}</h1>
        <p className="about-role">
          {profile.role} at {profile.current}
        </p>
        <p className="about-lead">{profile.lead}</p>
        <p className="about-actions">
          <Ext href={profile.cv} className="btn btn-primary">
            Résumé
          </Ext>
          <a href={`mailto:${profile.email}`} className="about-email">
            {profile.email}
          </a>
        </p>
        <dl className="specs">
          <div>
            <dt>Model</dt>
            <dd>{profile.role} (2026)</dd>
          </div>
          <div>
            <dt>Chip</dt>
            <dd>Flutter + Swift</dd>
          </div>
          <div>
            <dt>Memory</dt>
            <dd>
              <Ext href="https://klydo.mehuldadlani.dev" className="link">
                100K+ installs
              </Ext>{" "}
              on the Klydo app
            </dd>
          </div>
          <div>
            <dt>Storage</dt>
            <dd>
              <Ext href="https://klydo.mehuldadlani.dev" className="link">
                50+ releases
              </Ext>{" "}
              to production
            </dd>
          </div>
          <div>
            <dt>Diagnostics</dt>
            <dd>
              <OpenApp app="projects" className="link">
                2,600+ tests
              </OpenApp>{" "}
              in OpenArc
            </dd>
          </div>
          <div>
            <dt>Awards</dt>
            <dd>
              <OpenApp app="awards" className="link">
                5 podiums
              </OpenApp>{" "}
              at hackathons and a CTF
            </dd>
          </div>
          <div>
            <dt>Startup disk</dt>
            <dd>{profile.current}, 2026 – now</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>Serial</dt>
            <dd>MD-2026</dd>
          </div>
        </dl>
        <p className="about-foot">
          <OpenApp app="experience" className="btn">
            System Report…
          </OpenApp>
          <OpenApp app="projects" className="btn">
            Projects
          </OpenApp>
          <OpenApp app="mail" className="btn">
            Contact
          </OpenApp>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- Experience */

export function Experience() {
  return (
    <div className="report">
      <p className="report-intro">
        Four employers, one upgrade path. Everything below is also in the{" "}
        <Ext href={profile.cv} className="link">
          résumé
        </Ext>
        .
      </p>
      <ol className="jobs">
        {work.map((w) => {
          const current = w.end === null;
          return (
            <li key={w.id} className="job">
              <p className="job-when">{current ? "2026 – now" : w.period}</p>
              <div className="job-what">
                <h3>
                  {w.company}
                  {current && <span className="tag tag-live">Running</span>}
                </h3>
                {current ? (
                  <p className="job-meta">Bangalore. Process is in use, so the logs stay closed for now.</p>
                ) : (
                  <>
                    <p className="job-meta">
                      {w.role}, {w.mode.split(" · ").join(", ")}
                    </p>
                    <p className="job-sum">{w.summary}</p>
                    {w.points.length > 0 && (
                      <ul className="job-points">
                        {w.points.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    )}
                    {w.stack.length > 0 && (
                      <ul className="chips" aria-label={`${w.company} stack`}>
                        {w.stack.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                    {w.id === "klydo" && (
                      <p className="job-links">
                        <Ext href={w.link!.href} className="link">
                          {w.link!.label}
                        </Ext>
                        <OpenApp app="photos" className="link">
                          Open the screenshots
                        </OpenApp>
                      </p>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <h3 className="report-h">Installed languages and frameworks</h3>
      <dl className="stackgrid">
        {stack.map((g) => (
          <div key={g.group}>
            <dt>{g.group}</dt>
            <dd>{g.items.join(", ")}</dd>
          </div>
        ))}
      </dl>

      <h3 className="report-h">Firmware</h3>
      <p className="report-edu">
        {education.degree}, {education.school}, {education.period}.
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- Projects */

const statusLabel = { live: "Live", released: "Released", "in progress": "In progress" } as const;

export function Projects() {
  const [sel, setSel] = useState(projects[0].id);
  return (
    <div className="finder">
      <nav className="finder-side" aria-label="Projects">
        <p className="finder-group">Side projects</p>
        <ul>
          {projects.map((p) => (
            <li key={p.id}>
              <a
                href={`#${p.id}`}
                aria-current={sel === p.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setSel(p.id);
                }}
              >
                <Glyph name="folder" />
                {p.name}
              </a>
            </li>
          ))}
        </ul>
        <p className="finder-group">Shipped at work</p>
        <ul>
          <li>
            <OpenApp app="photos">
              <Glyph name="phone" />
              Klydo
            </OpenApp>
          </li>
        </ul>
      </nav>
      <div className="finder-main">
        {projects.map((p) => (
          <article key={p.id} id={p.id} className="proj" data-active={sel === p.id ? "" : undefined}>
            <p className="path" aria-hidden="true">
              Mehul <Glyph name="chevron" size={10} /> Projects <Glyph name="chevron" size={10} /> {p.name}
            </p>
            <header className="proj-head">
              {p.id === "openarc" ? (
                <Image src="/work/openarc-icon.png" alt="" width={56} height={56} className="proj-icon" />
              ) : (
                <span className="proj-icon proj-icon-doc" aria-hidden="true">
                  <Glyph name={p.id === "notch" ? "phone" : "doc"} size={26} />
                </span>
              )}
              <div>
                <h3>{p.name}</h3>
                <p className="proj-kind">
                  {p.kind}, {p.year}
                  <span className={`tag ${p.status === "in progress" ? "" : "tag-live"}`}>{statusLabel[p.status]}</span>
                </p>
              </div>
            </header>
            <p className="proj-pitch">{p.pitch}</p>
            {p.shots.length > 0 && (
              <div className="shots">
                {p.shots.map((s, i) => (
                  <Image
                    key={s.src}
                    src={s.src}
                    alt={s.alt}
                    width={s.w}
                    height={s.h}
                    sizes={i === 0 ? "(min-width: 768px) 660px, 100vw" : "(min-width: 768px) 330px, 50vw"}
                    className={i === 0 ? "shot shot-wide" : "shot"}
                  />
                ))}
              </div>
            )}
            <dl className="info">
              <div>
                <dt>Why it was hard</dt>
                <dd>{p.constraint}</dd>
              </div>
              {p.stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label.charAt(0).toUpperCase() + s.label.slice(1)}</dt>
                  <dd className="num">{s.value}</dd>
                </div>
              ))}
              <div>
                <dt>Built with</dt>
                <dd>{p.stack.join(", ")}</dd>
              </div>
              <div>
                <dt>Where</dt>
                <dd>
                  {p.links.length > 0 ? (
                    <span className="proj-links">
                      {p.links.map((l) => (
                        <Ext key={l.href} href={l.href} className="link">
                          {l.label}
                        </Ext>
                      ))}
                    </span>
                  ) : (
                    "Private repository"
                  )}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Photos */

export function Photos() {
  return (
    <div className="photos">
      <div className="photos-info">
        <h3>Klydo</h3>
        <p className="photos-when">
          {klydo.role}, {klydo.period}
        </p>
        <p>{klydo.summary}</p>
        <p className="photos-note">{klydo.note}</p>
        <p>
          <Ext href={klydo.link!.href} className="btn btn-primary">
            {klydo.link!.label}
          </Ext>
        </p>
      </div>
      <ul className="phones" data-scroll-x tabIndex={0} aria-label="Klydo screenshots">
        {klydo.shots!.map((s) => (
          <li key={s.src}>
            <figure>
              <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 768px) 220px, 60vw" />
              <figcaption>{s.alt.replace("Klydo ", "").replace(/^./, (c) => c.toUpperCase())}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ----------------------------------------------------------------- Awards */

export function Awards() {
  return (
    <div className="awards">
      <p className="awards-intro">
        {awards.length} podiums unlocked across hackathons and a CTF. None of them were participation trophies.
      </p>
      <ol className="notes-stack">
        {awards.map((a) => (
          <li key={a.event} className="ach">
            <span className="ach-icon" aria-hidden="true">
              <Glyph name="trophy" size={18} />
            </span>
            <div>
              <p className="ach-title">{a.event}</p>
              <p className="ach-sub">
                {/^\d/.test(a.place) ? `${a.place} place` : a.place}
                {a.note ? `, ${a.note}` : ""}
              </p>
            </div>
            {a.prize && <p className="ach-prize num">{a.prize}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------- Mail */

export function Mail() {
  const [subject, setSubject] = useState("Saw MehulOS, let's talk");
  const [body, setBody] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      /* clipboard blocked: the address is selectable right there */
    }
  };

  const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="mail">
      <div className="mail-row">
        <span className="mail-label">To</span>
        <a href={`mailto:${profile.email}`} className="mail-to">
          {profile.email}
        </a>
        <button type="button" className="btn btn-small" onClick={copy}>
          <Glyph name={copied ? "check" : "copy"} />
          <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
        </button>
      </div>
      <div className="mail-row">
        <label htmlFor="mail-subject" className="mail-label">
          Subject
        </label>
        <input
          id="mail-subject"
          name="subject"
          type="text"
          autoComplete="off"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>
      <label htmlFor="mail-body" className="sr-only">
        Message
      </label>
      <textarea
        id="mail-body"
        name="message"
        rows={6}
        placeholder="Hi Mehul, we have a role that needs someone who ships…"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="mail-foot">
        <a href={href} className="btn btn-primary">
          Send from your mail app
        </a>
        <p className="mail-else">
          Or find me on{" "}
          <Ext href={profile.linkedin} className="link">
            LinkedIn
          </Ext>{" "}
          and{" "}
          <Ext href={profile.github} className="link">
            GitHub
          </Ext>
          . Replies ship faster than app-store review.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Trash */

const trash = [
  { name: "jQuery", kind: "Dependency", when: "A while ago" },
  { name: "Firebase-Authentication tutorial (2023)", kind: "Bookmark", when: "Once it worked" },
  { name: "final_FINAL_v3.fig", kind: "Design file", when: "After v4" },
  { name: "TODO: refactor later.txt", kind: "Plain text", when: "Later" },
];

export function Trash() {
  const [tried, setTried] = useState(false);
  return (
    <div className="trash">
      <table>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Kind</th>
            <th scope="col">Deleted</th>
          </tr>
        </thead>
        <tbody>
          {trash.map((t) => (
            <tr key={t.name}>
              <th scope="row">
                <Glyph name="doc" />
                {t.name}
              </th>
              <td>{t.kind}</td>
              <td>{t.when}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="trash-foot">
        <button type="button" className="btn" onClick={() => setTried(true)}>
          Empty Trash
        </button>
        <p role="status">
          {tried ? "Can't empty the Trash: jQuery is still in use by something, somewhere." : "4 items, kept for sentimental reasons."}
        </p>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Settings */

type Theme = "auto" | "light" | "dark";
type Wall = "arcs" | "plain";

function Segmented<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="seg">
      <legend>{legend}</legend>
      <div className="seg-opts">
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Settings() {
  const [theme, setTheme] = useState<Theme>("auto");
  const [wall, setWall] = useState<Wall>("arcs");

  useEffect(() => {
    const d = document.documentElement.dataset;
    if (d.theme === "light" || d.theme === "dark") setTheme(d.theme);
    if (d.wall === "plain") setWall("plain");
  }, []);

  const apply = (key: "theme" | "wall", value: string, fallback: string) => {
    const d = document.documentElement.dataset;
    if (value === fallback) delete d[key];
    else d[key] = value;
    try {
      if (value === fallback) localStorage.removeItem(`mos-${key}`);
      else localStorage.setItem(`mos-${key}`, value);
    } catch {
      /* private mode: the setting just won't persist */
    }
  };

  return (
    <div className="settings">
      <Segmented
        legend="Appearance"
        name="theme"
        value={theme}
        options={[
          { value: "auto", label: "Auto" },
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
        onChange={(v) => {
          setTheme(v);
          apply("theme", v, "auto");
        }}
      />
      <Segmented
        legend="Wallpaper"
        name="wall"
        value={wall}
        options={[
          { value: "arcs", label: "Arcs" },
          { value: "plain", label: "Plain" },
        ]}
        onChange={(v) => {
          setWall(v);
          apply("wall", v, "arcs");
        }}
      />
      <dl className="specs settings-list">
        <div>
          <dt>Software update</dt>
          <dd>Automatic. 50+ production releases so far.</dd>
        </div>
        <div>
          <dt>Focus</dt>
          <dd>Shipping</dd>
        </div>
        <div>
          <dt>Sleep</dt>
          <dd>After the release goes out</dd>
        </div>
        <div>
          <dt>Time zone</dt>
          <dd>Bangalore, IST (UTC+5:30)</dd>
        </div>
      </dl>
    </div>
  );
}
