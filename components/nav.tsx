import { profile } from "@/lib/content";
import { ArrowUpRight } from "@/components/icons";
import { Tools } from "@/components/tools";

const links = [
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#awards", label: "Awards" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <>
    <div className="progress" aria-hidden />
    <header className="sticky top-0 z-50 border-b border-line-soft bg-field">
      <div className="wrap flex h-14 items-center justify-between gap-4">
        <a href="#top" className="font-display text-lg font-bold tracking-tight" aria-label="Mehul Dadlani, back to top">
          MD
        </a>
        <nav aria-label="Sections" className="flex items-center md:gap-2">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="inline-flex min-h-11 items-center px-2.5 text-[0.95rem] text-muted transition-colors hover:text-ink md:px-3"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Tools />
          <a href={profile.cv} target="_blank" rel="noreferrer" className="btn btn-redline !min-h-9 !px-3 !text-sm">
            CV <ArrowUpRight width={15} height={15} aria-hidden />
          </a>
        </div>
      </div>
    </header>
    </>
  );
}
