import { profile, receipts } from "@/lib/content";
import { Arrow } from "./icons";
import { EditionToggle, LocalTime } from "./edition";

const nav = [
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#awards", label: "Awards" },
  { href: "#contact", label: "Contact" },
];

export function Masthead() {
  return (
    <header className="masthead wrap">
      <p className="meta masthead-folio">
        <span>Issue №26</span>
        <span className="masthead-now">Now at {profile.current}</span>
        <span>
          <span className="masthead-place">Bangalore, </span>
          <LocalTime />
        </span>
      </p>
      <nav aria-label="Sections" className="masthead-nav">
        {nav.map((n) => (
          <a key={n.href} href={n.href}>
            <span className="swap">
              <span className="swap-a">{n.label}</span>
              <span className="swap-b" aria-hidden="true">
                {n.label}
              </span>
            </span>
          </a>
        ))}
      </nav>
      <EditionToggle />
    </header>
  );
}

export function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="name">
      <h1 id="name" className="name">
        <span className="name-line">
          <span className="name-word">{profile.first}</span>
        </span>{" "}
        <span className="name-line">
          <em className="name-word name-italic">{profile.last}</em>
        </span>
      </h1>

      <div className="hero-grid">
        <div className="hero-intro">
          <p className="meta hero-role">
            <span className="hero-role-title">{profile.role}</span>
            <span>{profile.location}</span>
          </p>
          <p className="hero-lead">
            I build products <em>end to end</em> — mobile, native and the release train behind
            them.
          </p>
        </div>

        <div className="hero-now">
          <p className="hero-current">
            Currently at <strong>{profile.current}</strong>, since 2026. Before that, Klydo, Avex and
            GoGlobally.
          </p>
          <div className="hero-actions">
            <a className="btn" href={profile.cv} target="_blank" rel="noopener">
              Résumé <Arrow />
            </a>
            <a className="link hero-email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
        </div>
      </div>

      <ul className="receipts" aria-label="In numbers">
        {receipts.map((r) => {
          const external = r.href?.startsWith("http");
          return (
            <li key={r.label}>
              <a
                href={r.href}
                {...(external ? { target: "_blank", rel: "noopener" } : {})}
                className="receipt"
              >
                <span className="receipt-value">{r.value}</span>
                <span className="receipt-label">
                  {r.label} <Arrow />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
