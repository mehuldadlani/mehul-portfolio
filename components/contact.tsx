import { currentYear, profile } from "@/lib/content";
import { CopyEmail } from "@/components/copy-email";
import { ReleaseTrain } from "@/components/release-train";
import { ArrowUpRight } from "@/components/icons";

const [user, domain] = profile.email.split("@");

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

        <div className="mt-8 flex flex-wrap gap-3 md:mt-10">
          <CopyEmail email={profile.email} className="border-ink bg-ink !text-paper hover:opacity-85" />
          <a href={profile.cv} target="_blank" rel="noreferrer" className="btn hover:bg-ink/10">
            Résumé <ArrowUpRight />
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="btn hover:bg-ink/10">
            GitHub <ArrowUpRight />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn hover:bg-ink/10">
            LinkedIn <ArrowUpRight />
          </a>
        </div>

        <ReleaseTrain />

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
