import type { CSSProperties } from "react";
import { profile, receipts } from "@/lib/content";
import { DitherShader } from "@/components/dither-shader";
import { ArrowUpRight, GitHub, LinkedIn, Mail } from "@/components/icons";

/* stagger index for the CSS .rise entrance — runs before hydration */
const i = (n: number) => ({ "--i": n }) as CSSProperties;

export function Hero() {
  return (
    <section
      id="top"
      className="relative grid grid-cols-1 gap-6 px-4 pt-20 pb-10 sm:px-6 lg:min-h-[min(100svh,960px)] lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:pt-24"
    >
      <div className="flex flex-col justify-center">
        <p className="rise flex items-center gap-3 font-mono text-[12px] text-muted" style={i(0)}>
          <span className="inline-flex items-center gap-2 border border-[var(--line-strong)] px-2 py-1 text-ink">
            <span className="h-1.5 w-1.5 bg-accent" aria-hidden />
            Now at {profile.current}
          </span>
          <span>{profile.location}</span>
        </p>

        <h1
          className="rise font-display mt-6 text-[clamp(3rem,9vw,6rem)] font-medium leading-[0.9] tracking-[-0.025em] text-ink"
          style={i(1)}
        >
          {profile.first}
          <br />
          {profile.last}
        </h1>

        <p
          className="rise font-display mt-6 max-w-xl text-[clamp(1.25rem,2.2vw,1.65rem)] leading-[1.2] text-ink"
          style={i(2)}
        >
          {profile.lead}
        </p>

        <p
          className="rise mt-4 max-w-xl text-[15px] leading-relaxed text-muted"
          style={i(3)}
        >
          {profile.bio}
        </p>

        {/* receipts — each number links to its proof */}
        <ul
          className="rise mt-8 grid max-w-xl grid-cols-2 border-t border-l border-[var(--line)] sm:grid-cols-4"
          style={i(4)}
        >
          {receipts.map((r) => (
            <li key={r.label} className="border-r border-b border-[var(--line)]">
              <a
                href={r.href}
                {...(r.href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group flex h-full flex-col gap-1 p-3 transition-colors hover:bg-[var(--surface)]"
              >
                <span className="font-display text-[1.6rem] leading-none tabular-nums text-ink transition-colors group-hover:text-accent">
                  {r.value}
                </span>
                <span className="font-mono text-[11.5px] leading-snug text-muted">{r.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-3" style={i(5)}>
          <a
            href={profile.cv}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border border-accent bg-accent px-5 font-mono text-[13px] font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--accent-bright)] active:scale-[0.97]"
          >
            Résumé <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="link-sweep inline-flex min-h-11 items-center gap-2 font-mono text-[13px] text-ink hover:text-accent"
          >
            <Mail className="h-4 w-4" /> Email
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="link-sweep inline-flex min-h-11 items-center gap-2 font-mono text-[13px] text-ink hover:text-accent"
          >
            <GitHub className="h-4 w-4" /> GitHub
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="link-sweep inline-flex min-h-11 items-center gap-2 font-mono text-[13px] text-ink hover:text-accent"
          >
            <LinkedIn className="h-4 w-4" /> LinkedIn
          </a>
        </div>
      </div>

      {/* shader panel — decorative; short strip on phones so it never
          pushes the work below an empty screen */}
      <div className="rise panel tick relative h-40 overflow-hidden sm:h-64 lg:h-auto" style={i(2)} aria-hidden>
        <span className="tick-b" />
        <DitherShader className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between p-3 font-mono text-[11px] text-[oklch(0.92_0.04_250)]">
          <span className="bg-[color-mix(in_oklab,var(--bg-deep)_60%,transparent)] px-1.5 py-0.5">
            fbm noise · bayer 8×8
          </span>
          <span className="bg-[color-mix(in_oklab,var(--bg-deep)_60%,transparent)] px-1.5 py-0.5">
            webgl
          </span>
        </div>
      </div>
    </section>
  );
}
