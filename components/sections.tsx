import Image from "next/image";
import { awards, currentYear, education, profile, projects, receipts, stack, work } from "@/lib/content";
import {
  ArrowUpRight,
  Chevron,
  Doc,
  GitHub,
  LinkedIn,
  Mail,
  Star,
  Trophy,
} from "./icons";
import { CopyEmail, CutoutPicker } from "./bits";

const confido = work.find((w) => w.id === "confido")!;
const klydo = work.find((w) => w.id === "klydo")!;
const earlier = work.filter((w) => w.id !== "confido" && w.id !== "klydo");
const openarc = projects.find((p) => p.id === "openarc")!;
const notch = projects.find((p) => p.id === "notch")!;
const applyos = projects.find((p) => p.id === "applyos")!;

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const isExt = (href: string) => href.startsWith("http");

/* ---------------------------------------------------------------- */

export function TopBar() {
  return (
    <header className="topbar">
      <a href="#top" className="brand">
        <span className="brand-mark" aria-hidden="true">
          MD
        </span>
        {profile.name}
      </a>
      <nav aria-label="Sections" className="topnav">
        <a href="#work">Work</a>
        <a href="#projects">Projects</a>
        <a href="#awards">Awards</a>
        <a href="#contact">Contact</a>
        <a href={profile.cv} {...ext} className="pill pill-solid pill-sm">
          Résumé
        </a>
      </nav>
    </header>
  );
}

/* ---------------------------------------------------------------- */

export function Hero() {
  return (
    <section id="top" className="hero" data-screen="lock" data-tab="home" aria-labelledby="hero-title">
      <p className="now">
        <span className="now-dot" aria-hidden="true" />
        Now at {profile.current}
      </p>
      <h1 id="hero-title" className="hero-title">
        {profile.name}
      </h1>
      <p className="hero-role">{profile.role}, Bangalore</p>
      <p className="hero-lead">{profile.lead}</p>
      <div className="hero-cta">
        <a href={profile.cv} {...ext} className="pill pill-solid">
          <Doc /> Résumé
        </a>
        <a href={`mailto:${profile.email}`} className="pill pill-tint">
          <Mail /> {profile.email}
        </a>
      </div>

      <h2 className="group-title">Receipts</h2>
      <ul className="group receipts">
        {receipts.map((r) => (
          <li key={r.label}>
            <a href={r.href} {...(r.href && isExt(r.href) ? ext : {})} className="row">
              <span className="receipt-value">{r.value}</span>
              <span className="row-label">{r.label}</span>
              {r.href && isExt(r.href) ? <ArrowUpRight className="row-go" /> : <Chevron className="row-go" />}
            </a>
          </li>
        ))}
      </ul>

      <div className="screentime" data-nope>
        <div className="screentime-head">
          <span>Screen Time</span>
          <span className="screentime-note">daily average, self-reported</span>
        </div>
        <div className="screentime-bar" aria-hidden="true">
          <span className="st-code" />
          <span className="st-social" />
        </div>
        <p className="screentime-legend">
          <span>
            <i className="sw sw-code" aria-hidden="true" />
            14h coding
          </span>
          <span>
            <i className="sw sw-social" aria-hidden="true" />
            2m social media
          </span>
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="chips" aria-label="Stack">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

const KLYDO_STEPS = [
  { screen: "klydo-feed", title: "Server-driven UI" },
  { screen: "klydo-cats", title: "Full-stack features" },
  { screen: "klydo-ship", title: "The release train" },
];

export function Work() {
  return (
    <section id="work" className="section" data-tab="work" aria-labelledby="work-title">
      <h2 id="work-title" className="large-title">
        Work
      </h2>

      <article className="job job-now" data-screen="confido" aria-labelledby="job-confido">
        <div className="job-head">
          <span className="app-icon app-icon-confido" aria-hidden="true">
            C
          </span>
          <div>
            <h3 id="job-confido" className="job-company">
              {confido.company}
            </h3>
            <p className="job-meta">
              <span className="tnum">2026 – now</span>, Bangalore
            </p>
          </div>
          <span className="badge badge-live">Current</span>
        </div>
      </article>

      <article id="klydo" className="job" aria-labelledby="job-klydo">
        <div className="job-head">
          <span className="app-icon app-icon-klydo" aria-hidden="true">
            K
          </span>
          <div>
            <h3 id="job-klydo" className="job-company">
              {klydo.company}
            </h3>
            <p className="job-meta">
              {klydo.role}, <span className="tnum">{klydo.period}</span>
            </p>
          </div>
        </div>
        <p className="job-summary">{klydo.summary}</p>

        <div className="shots-strip" data-scroll-x>
          {[
            klydo.shots![0],
            { src: "/work/klydo-categories.webp", alt: "Klydo config-driven category navigation", w: 834, h: 1804 },
            klydo.shots![1],
          ].map((s) => (
            <Image key={s.src} src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="180px" className="shot" />
          ))}
        </div>

        <ol className="steps">
          {klydo.points.map((pt, i) => (
            <li key={i} className="step" data-screen={KLYDO_STEPS[i]?.screen}>
              <h4 className="step-title">{KLYDO_STEPS[i]?.title}</h4>
              <p>{pt}</p>
            </li>
          ))}
        </ol>

        <figure className="review" data-nope>
          <div className="stars" aria-label="Five stars">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} width={16} height={16} />
            ))}
          </div>
          <blockquote>“Shipped an OTA hotfix before I finished my complaint.”</blockquote>
          <figcaption>
            Mehul’s mom, <span className="review-tag">a joke review, not a real user</span>
          </figcaption>
        </figure>

        <Chips items={klydo.stack} />
        <p className="job-note">{klydo.note}</p>
        <a href={klydo.link!.href} {...ext} className="pill pill-tint">
          {klydo.link!.label} <ArrowUpRight />
        </a>
      </article>

      <div className="earlier" data-screen="update">
        <h3 className="group-title">Earlier</h3>
        <ul className="group">
          {earlier.map((w) => (
            <li key={w.id} className="row row-stack">
              <div className="row-top">
                <span className="row-strong">{w.company}</span>
                <span className="row-meta tnum">{w.period}</span>
              </div>
              <span className="row-sub">{w.role}</span>
              <p className="row-body">{w.summary}</p>
              {w.points.length > 0 && (
                <ul className="bullets">
                  {w.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          <li className="row row-stack">
            <div className="row-top">
              <span className="row-strong">{education.school}</span>
              <span className="row-meta tnum">{education.period}</span>
            </div>
            <span className="row-sub">{education.degree}</span>
          </li>
        </ul>

        <h3 className="group-title">Stack</h3>
        <ul className="group">
          {stack.map((g) => (
            <li key={g.group} className="row row-stack">
              <span className="row-strong">{g.group}</span>
              <span className="row-body">{g.items.join(", ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

function Stats({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <dl className="stats">
      {stats.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd className="tnum">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Projects() {
  const [hero, ...rest] = openarc.shots;
  return (
    <section id="projects" className="section" data-tab="projects" aria-labelledby="projects-title">
      <h2 id="projects-title" className="large-title">
        Projects
      </h2>

      <article id="openarc" className="project" data-screen="openarc" aria-labelledby="p-openarc">
        <div className="project-head">
          <Image src="/work/openarc-icon.png" alt="" width={56} height={56} className="project-icon" />
          <div>
            <h3 id="p-openarc" className="job-company">
              {openarc.name}
            </h3>
            <p className="job-meta">
              {openarc.kind}, <span className="tnum">{openarc.year}</span>
            </p>
          </div>
        </div>
        <div className="mac">
          <div className="mac-bar" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <Image src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} sizes="(min-width: 768px) 560px, 92vw" />
        </div>
        <div className="mac-thumbs">
          {rest.map((s) => (
            <Image key={s.src} src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 768px) 270px, 45vw" />
          ))}
        </div>
        <p className="project-pitch">{openarc.pitch}</p>
        <p className="project-body">{openarc.constraint}</p>
        <Stats stats={openarc.stats} />
        <Chips items={openarc.stack} />
      </article>

      <article id="notch" className="project" data-screen="notch" aria-labelledby="p-notch">
        <div className="project-head">
          <span className="app-icon app-icon-notch" aria-hidden="true">
            <i />
          </span>
          <div>
            <h3 id="p-notch" className="job-company">
              {notch.name}
            </h3>
            <p className="job-meta">
              {notch.kind}, <span className="tnum">{notch.year}</span>
            </p>
          </div>
          <span className="badge badge-live">Live</span>
        </div>
        <p className="project-pitch">{notch.pitch}</p>
        <CutoutPicker />
        <p className="project-body">{notch.constraint}</p>
        <Stats stats={notch.stats} />
        <Chips items={notch.stack} />
        <div className="link-row">
          {notch.links.map((l) => (
            <a key={l.href} href={l.href} {...ext} className="pill pill-tint">
              {l.label === "GitHub" ? <GitHub /> : null}
              {l.label} <ArrowUpRight />
            </a>
          ))}
        </div>
      </article>

      <article id="applyos" className="project" data-screen="applyos" aria-labelledby="p-applyos">
        <div className="project-head">
          <span className="app-icon app-icon-applyos" aria-hidden="true">
            A
          </span>
          <div>
            <h3 id="p-applyos" className="job-company">
              {applyos.name}
            </h3>
            <p className="job-meta">
              {applyos.kind}, <span className="tnum">{applyos.year}</span>
            </p>
          </div>
          <span className="badge">In progress</span>
        </div>
        <p className="project-pitch">{applyos.pitch}</p>
        <p className="project-body">{applyos.constraint}</p>
        <Stats stats={applyos.stats} />
        <Chips items={applyos.stack} />
      </article>
    </section>
  );
}

/* ---------------------------------------------------------------- */

export function Awards() {
  return (
    <section id="awards" className="section" data-tab="awards" data-screen="awards" aria-labelledby="awards-title">
      <h2 id="awards-title" className="large-title">
        Awards
      </h2>
      <p className="section-lead">Five hackathon and CTF podiums. Most of them cost a night of sleep.</p>
      <ul className="group awards">
        {awards.map((a) => (
          <li key={a.event} className="row">
            <span className="award-icon" aria-hidden="true">
              <Trophy width={18} height={18} />
            </span>
            <span className="award-main">
              <span className="row-strong">{a.event}</span>
              {a.note && <span className="row-sub">{a.note}</span>}
            </span>
            <span className="award-place">
              <span className="row-strong">{a.place}</span>
              {a.prize && <span className="row-sub tnum">{a.prize}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- */

export function Contact() {
  return (
    <section id="contact" className="section contact" data-tab="contact" data-screen="contact" aria-labelledby="contact-title">
      <h2 id="contact-title" className="large-title">
        Contact
      </h2>
      <div className="sheet">
        <span className="grabber" aria-hidden="true" />
        <div className="sheet-head">
          <span className="avatar" aria-hidden="true">
            MD
          </span>
          <div>
            <p className="row-strong">{profile.name}</p>
            <p className="row-sub">
              {profile.role}, {profile.current}
            </p>
          </div>
        </div>
        <p className="sheet-copy">
          Hiring for mobile, native or product engineering? Email is fastest. I reply from Bangalore, {profile.timezone}.
        </p>
        <ul className="targets">
          <li>
            <a href={`mailto:${profile.email}`} className="target">
              <span className="target-icon t-mail">
                <Mail />
              </span>
              Email
            </a>
          </li>
          <li>
            <a href={profile.cv} {...ext} className="target">
              <span className="target-icon t-cv">
                <Doc />
              </span>
              Résumé
            </a>
          </li>
          <li>
            <a href={profile.github} {...ext} className="target">
              <span className="target-icon t-gh">
                <GitHub />
              </span>
              GitHub
            </a>
          </li>
          <li>
            <a href={profile.linkedin} {...ext} className="target">
              <span className="target-icon t-in">
                <LinkedIn />
              </span>
              LinkedIn
            </a>
          </li>
        </ul>
        <ul className="group sheet-actions">
          <li>
            <CopyEmail email={profile.email} />
          </li>
          <li>
            <a href={profile.cv} {...ext} className="row row-action">
              <span className="row-label">Open résumé</span>
              <ArrowUpRight className="row-go" />
            </a>
          </li>
        </ul>
      </div>
      <footer className="footer">
        <p>
          © <span className="tnum">{currentYear}</span> {profile.name}. Built like an app, shipped like a website.
        </p>
      </footer>
    </section>
  );
}
