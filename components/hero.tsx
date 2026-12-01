import type { CSSProperties } from "react";
import { profile, work } from "@/lib/content";
import { Out } from "./bits";
import { Press } from "./press";

const NAV = [
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#awards", label: "Awards" },
  { href: "#contact", label: "Contact" },
];

function Letters({ word }: { word: string }) {
  return [...word].map((c, i) => (
    <span key={i} className="ltr" style={{ "--i": i } as CSSProperties}>
      {c}
    </span>
  ));
}

export function Hero() {
  const now = work[0];
  return (
    <section className="poster hero" id="top" aria-label="Introduction">
      <div className="inner">
        <div className="grid bar">
          <a className="bar-name" href="#top">
            {profile.name}
          </a>
          <nav className="bar-nav" aria-label="Sections">
            {NAV.map((n) => (
              <a key={n.href} href={n.href}>
                {n.label}
              </a>
            ))}
          </nav>
        </div>

        <h1 className="name">
          <span className="sr-only">{profile.name}</span>
          <span className="name-l1" aria-hidden="true">
            <Letters word={profile.first} />
          </span>
          <span className="name-l2" aria-hidden="true">
            <Letters word={profile.last} />
          </span>
        </h1>
        <div className="under">
          <Press />
          <p className="note fig">
            Fig. 1. The name, set large enough to survive a 20-second skim.
            <span className="js-only"> It is a variable font: run a cursor across it.</span>
          </p>
        </div>

        <div className="grid hero-cap">
          <div className="hc-role">
            <p className="big">{profile.role}</p>
            <p className="meta mut">{profile.location}</p>
            <p className="meta mut">{profile.timezone.replace(" · ", ", ")}</p>
          </div>
          <p className="hc-lead">{profile.lead}</p>
          <div className="hc-now">
            <p className="label">Now</p>
            <p className="big">{now.company}</p>
            <p className="meta mut nums">{now.period.toLowerCase()}</p>
          </div>
          <div className="hc-links">
            <a className="btn" href={profile.cv}>
              Résumé <Out />
            </a>
            <a className="lnk" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
