import { profile, currentYear } from "@/lib/content";
import { CopyEmail, LocalTime } from "@/components/telemetry";
import { ArrowUpRight, GitHub, LinkedIn, Mail } from "@/components/icons";

export function Contact() {
  return (
    <footer id="contact" className="border-t border-[var(--line)] px-4 pt-20 pb-8 sm:px-6 md:pt-28">
      <div className="mx-auto max-w-[1280px]">
        <h2 className="font-display text-[clamp(2.6rem,9vw,6rem)] font-medium leading-[0.9] tracking-[-0.02em] text-ink">
          Let&rsquo;s talk
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="max-w-md text-[16px] leading-relaxed text-muted">
              Hiring, building something, or want to talk shop about Flutter, Swift or security? Email is the fastest way to reach me.
            </p>
            <div className="mt-7 flex flex-wrap items-stretch gap-2">
              <a
                href={`mailto:${profile.email}`}
                className="group inline-flex min-h-12 items-center gap-3 border border-[var(--line-strong)] bg-[var(--surface)] px-5 font-mono text-[14px] text-ink transition-colors hover:border-accent hover:text-accent"
              >
                <Mail className="h-5 w-5" />
                {profile.email}
              </a>
              <CopyEmail className="min-h-12 min-w-20 border border-[var(--line)] px-4 font-mono text-[13px] text-muted transition-colors hover:border-accent hover:text-accent" />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 font-mono text-[13px]">
              <a href={profile.cv} target="_blank" rel="noreferrer" className="link-sweep inline-flex min-h-11 items-center gap-2 text-ink hover:text-accent">
                Résumé <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer" className="link-sweep inline-flex min-h-11 items-center gap-2 text-ink hover:text-accent">
                <GitHub className="h-4 w-4" /> GitHub
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link-sweep inline-flex min-h-11 items-center gap-2 text-ink hover:text-accent">
                <LinkedIn className="h-4 w-4" /> LinkedIn
              </a>
            </div>
          </div>

          <dl className="flex flex-col gap-3 font-mono text-[12.5px] md:col-span-5 md:border-l md:border-[var(--line)] md:pl-8">
            <Row k="Based in" v={profile.location} />
            <Row k="Local time" v={<LocalTime />} />
            <Row k="Now" v={profile.current} />
            <Row k="Built with" v="Next.js, raw WebGL, Nippo + JetBrains Mono" />
          </dl>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-[var(--line)] pt-5 font-mono text-[12px] text-muted sm:flex-row sm:justify-between">
          <span>© {currentYear} {profile.name}</span>
          <a href="#top" className="hover:text-accent">Back to top</a>
        </div>
      </div>
    </footer>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right text-ink">{v}</dd>
    </div>
  );
}
