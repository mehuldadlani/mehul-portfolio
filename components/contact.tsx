import { currentYear, profile, projects } from "@/lib/content";
import { CopyEmail } from "@/components/copy-email";
import { ReleaseTrain } from "@/components/release-train";
import { SignalGame } from "@/components/signal-game";
import { ArrowUpRight } from "@/components/icons";

const [user, domain] = profile.email.split("@");

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const pub = projects.find((p) => p.id === "notch")?.links.find((l) => l.label === "pub.dev");

/* Every way to reach me that lib/content.ts knows about. */
const reach = [
  { label: "Résumé", value: bare(profile.cv), href: profile.cv },
  { label: "GitHub", value: `@${profile.githubHandle}`, href: profile.github },
  { label: "LinkedIn", value: bare(profile.linkedin).replace("linkedin.com/", ""), href: profile.linkedin },
  ...(pub ? [{ label: "pub.dev", value: bare(pub.href).replace("pub.dev/packages/", ""), href: pub.href }] : []),
];

/* The one place the signal colour takes the whole surface. */
export function Contact() {
  return (
    <footer id="contact" aria-labelledby="contact-h" className="theme-signal">
      <div className="wrap pb-8 pt-20 md:pt-28">
        <h2 id="contact-h" className="h-section">
          Contact
        </h2>
        <p className="mt-8 max-w-[44ch] text-xl font-medium leading-snug md:mt-12 md:text-2xl">
          Hiring, or building something across mobile and native? Email is the fastest way to
          reach me.
        </p>

        <a
          href={`mailto:${profile.email}`}
          className="mail-xl group mt-10 block w-fit max-w-full md:mt-14"
        >
          <span className="underline decoration-transparent decoration-[0.06em] underline-offset-[0.12em] transition-[text-decoration-color] duration-200 group-hover:decoration-ink">
            {user}
            <br />@{domain}
          </span>
        </a>

        <div className="mt-8 md:mt-10">
          <CopyEmail email={profile.email} className="border-ink bg-ink !text-paper hover:opacity-85" />
        </div>

        <ul data-qa="reach" className="mt-10 grid border-t-2 border-ink sm:grid-cols-2 sm:gap-x-10 md:mt-14 lg:grid-cols-4">
          {reach.map((r) => (
            <li key={r.label} className="border-b border-ink/25">
              <a
                href={r.href}
                target="_blank"
                rel="noreferrer"
                className="row-link group grid min-h-[4.5rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-1 py-3 hover:!bg-ink/10 sm:px-2"
              >
                <span className="min-w-0">
                  <span className="block text-[0.9375rem] font-medium">{r.label}</span>
                  <span className="block text-xl font-bold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere]">
                    {r.value}
                  </span>
                </span>
                <ArrowUpRight className="arrow" />
              </a>
            </li>
          ))}
        </ul>

        <ReleaseTrain />

        <SignalGame />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t-2 border-ink pt-5 text-[0.9375rem] font-medium">
          <p>
            © {currentYear} {profile.name}. {profile.location}.
          </p>
          <p className="hidden items-center gap-2 md:flex">
            <span className="kbd">⌘K</span> runs everything on this page.{" "}
            <span className="kbd">Q</span> prints the short version.
          </p>
        </div>
      </div>
    </footer>
  );
}
