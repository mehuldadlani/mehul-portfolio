import { profile, currentYear } from "@/lib/content";
import { Arrow } from "./icons";

export function Contact() {
  const links = [
    { label: "Résumé", href: profile.cv },
    { label: "GitHub", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
  ];
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap">
      <h2 id="contact-title" className="sec-title">
        Contact
      </h2>
      <p className="contact-line">
        The fastest way to reach me is <em>email.</em>
      </p>
      <a className="contact-email" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <ul className="contact-links">
        {links.map((l) => (
          <li key={l.href}>
            <a className="link" href={l.href} target="_blank" rel="noopener">
              {l.label} <Arrow />
            </a>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}

export function Colophon() {
  return (
    <footer className="colophon wrap">
      <h2 className="colophon-title">Colophon</h2>
      <p>
        Set in Instrument Serif, Schibsted Grotesk and JetBrains Mono. Built with Next.js and
        published from Bangalore ({profile.timezone}).
      </p>
      <p className="meta">© {currentYear} {profile.name}</p>
    </footer>
  );
}
