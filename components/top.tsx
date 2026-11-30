import { profile, receipts } from "@/lib/content";
import { FactsToggle, SecretsCounter, DeviceToggles } from "./arcade";

const NAV = [
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#awards", label: "Awards" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#top" className="brand" aria-label="MD-26 Pocket, back to top">
          <svg viewBox="0 0 10 14" width="20" height="28" shapeRendering="crispEdges" aria-hidden="true">
            <rect x="0" y="0" width="10" height="14" fill="var(--hot)" />
            <rect x="2" y="2" width="6" height="5" fill="var(--screen)" />
            <rect x="2" y="9" width="1" height="3" fill="var(--night)" />
            <rect x="1" y="10" width="3" height="1" fill="var(--night)" />
            <rect x="6" y="9" width="2" height="2" fill="var(--night)" />
          </svg>
          <span>
            MD-26 <span className="brand-sub">Pocket</span>
          </span>
        </a>
        <nav aria-label="Sections" className="nav">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-tools">
          <SecretsCounter />
          <FactsToggle />
        </div>
      </div>
    </header>
  );
}

const STATS = [
  { name: "Flutter", fill: 9, receipt: receipts[0] },
  { name: "Shipping", fill: 9, receipt: receipts[1] },
  { name: "Swift", fill: 8, receipt: receipts[2] },
  {
    name: "Security",
    fill: 7,
    receipt: { value: "B.Tech", label: `in Cyber Security, plus a CTF podium`, href: "#awards" },
  },
];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="device">
        <div className="device-top">
          <p className="device-label">
            <span className="led" aria-hidden="true" />
            MD-26 Pocket
          </p>
          <DeviceToggles />
        </div>

        <div className="screen-frame title-frame">
          <div className="screen crt-target">
            <div className="boot">
              <p className="p1">Player 1</p>
              <h1 id="hero-name" className="hero-name">
                {profile.first} <span>{profile.last}</span>
              </h1>
              <dl className="player-card">
                <div>
                  <dt>Class</dt>
                  <dd>{profile.role}</dd>
                </div>
                <div>
                  <dt>Guild</dt>
                  <dd>{profile.current}</dd>
                </div>
                <div>
                  <dt>Home</dt>
                  <dd>Bangalore</dd>
                </div>
              </dl>
              <p className="hero-lead">{profile.lead}</p>
              <p className="start-row">
                <a href="#work" className="press-start">
                  Press start
                </a>
                <a href="#facts" className="skip-link">
                  Skip cutscene
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="controls">
          <svg className="dpad" viewBox="0 0 15 15" width="90" height="90" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M5 0h5v5h5v5h-5v5H5v-5H0V5h5z" fill="var(--night)" />
            <path d="M6 1h3v4H6zM6 10h3v4H6zM1 6h4v3H1zM10 6h4v3h-4z" fill="var(--dpad)" />
            <rect x="7" y="7" width="1" height="1" fill="var(--dpad)" />
          </svg>
          <div className="ab">
            <a href={profile.cv} className="ab-btn ab-a">
              <span className="ab-cap" aria-hidden="true">
                A
              </span>
              <span className="ab-label">
                Résumé
                <small>cv.mehuldadlani.dev</small>
              </span>
            </a>
            <a href={`mailto:${profile.email}`} className="ab-btn ab-b">
              <span className="ab-cap" aria-hidden="true">
                B
              </span>
              <span className="ab-label">
                Email
                <small>{profile.email}</small>
              </span>
            </a>
          </div>
        </div>

        <div className="screen-frame stats-frame">
          <div className="screen screen-dark crt-target">
            <h2 className="stats-h">Stats</h2>
            <ul className="stats">
              {STATS.map((s) => (
                <li key={s.name}>
                  <span className="stat-name">{s.name}</span>
                  <span className="bar" aria-hidden="true">
                    {Array.from({ length: 10 }, (_, i) => (
                      <i key={i} data-on={i < s.fill || undefined} />
                    ))}
                  </span>
                  <a className="stat-receipt" href={s.receipt.href}>
                    <b className="tnum">{s.receipt.value}</b> {s.receipt.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="stats-note">Bars are self-reported. The receipts are linked.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
