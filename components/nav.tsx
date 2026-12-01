import { profile } from "@/lib/content";
import { CommandButton } from "./command-button";

const LINKS = [
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#awards", label: "Awards" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="nav">
      <div className="wrap flex h-full items-center justify-between gap-2">
        <a href="#top" className="min-w-7 gap-2.5 font-bold" aria-label={`${profile.name}, back to top`}>
          <span aria-hidden className="tone-50 block size-5 border-2 border-fg" style={{ "--tc": "var(--accent)" } as React.CSSProperties} />
          <span className="hidden md:inline">{profile.githubHandle}</span>
        </a>
        <nav aria-label="Sections" className="flex items-center sm:gap-1">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="nav-link">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <CommandButton className="js-only meta hidden border border-fg px-2 hover:bg-fg hover:text-bg sm:inline-flex" />
          <a href={profile.cv} target="_blank" rel="noreferrer" className="nav-link">
            CV&nbsp;<span aria-hidden>↗</span>
          </a>
        </div>
      </div>
    </header>
  );
}
