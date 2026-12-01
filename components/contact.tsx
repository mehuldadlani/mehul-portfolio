import { currentYear, profile } from "@/lib/content";
import { CommandButton } from "./command-button";
import { GamePanel } from "./game-panel";

export function Contact() {
  const links = [
    { label: "GitHub", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
    { label: "CV", href: profile.cv },
  ];
  return (
    <section id="contact" className="wrap sect">
      <div className="grid gap-x-12 gap-y-8 border-t-2 border-fg pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 className="display sect-title">Contact</h2>
          <p className="mt-4 max-w-[36ch] text-muted">
            Hiring, or building something that has to ship? Email is the lossless channel.
          </p>
        </div>
        <div className="lg:pt-2">
          <a
            href={`mailto:${profile.email}`}
            className="link inline-block py-2 font-display text-[clamp(1.1rem,5.2vw,2.4rem)] font-extrabold leading-tight [font-stretch:112%] [overflow-wrap:anywhere] lg:text-[clamp(1.5rem,2.9vw,2.4rem)]"
          >
            {profile.email}
          </a>
          <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-4 pr-1.5">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noreferrer" className="lift">
                  <span className="face btn btn-quiet">
                    {l.label} <span aria-hidden>↗</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <>
      <div className="ramp ramp-up" aria-hidden />
      <footer className="slab">
        <div className="wrap pb-8 pt-10">
          <GamePanel />
          <div className="meta mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t-2 border-fg pt-4">
            <p>
              © {currentYear} {profile.name}
            </p>
            <p className="max-w-[62ch] text-muted">
              Set in Anybody, Schibsted Grotesk and Azeret Mono. Every tone on this page is three inks and a Bayer matrix.
            </p>
            <CommandButton
              label="Command palette"
              className="js-only no-print link inline-flex min-h-11 items-center"
            />
          </div>
        </div>
      </footer>
    </>
  );
}
