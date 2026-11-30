import Image from "next/image";
import { projects, type Project } from "@/lib/content";
import { Reveal } from "@/components/motion";
import { SectionHead } from "@/components/section-head";
import { ArrowUpRight } from "@/components/icons";

const STATUS: Record<Project["status"], string> = {
  live: "Live",
  released: "Released",
  "in progress": "In progress",
};

export function Projects() {
  const [lead, ...rest] = projects;

  return (
    <section id="projects" className="border-t border-[var(--line)] px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-[1280px]">
        <SectionHead title="Projects" aside="built on my own time" />

        {/* lead project — a full plate */}
        <Reveal as="article" className="panel tick grid grid-cols-1 lg:grid-cols-12">
          <span className="tick-b" />
          <div id={lead.id} className="flex flex-col p-6 md:p-8 lg:col-span-5">
            <Meta p={lead} />
            <h3 className="font-display mt-4 text-[clamp(2rem,4vw,3rem)] font-medium leading-none text-ink">
              {lead.name}
            </h3>
            <p className="mt-4 text-[16px] leading-relaxed text-ink">{lead.pitch}</p>
            <p className="mt-4 text-[14.5px] leading-relaxed text-muted">
              <span className="text-ink">The hard part. </span>
              {lead.constraint}
            </p>
            <Stats p={lead} />
            <Stack p={lead} />
            <Links p={lead} />
          </div>
          <div className="relative border-t border-[var(--line)] lg:col-span-7 lg:border-t-0 lg:border-l">
            <Image
              src={lead.shots[0].src}
              alt={lead.shots[0].alt}
              width={lead.shots[0].w}
              height={lead.shots[0].h}
              sizes="(min-width: 1024px) 700px, 100vw"
              className="h-full w-full object-cover object-left-top"
            />
          </div>
        </Reveal>

        {lead.shots.length > 1 && (
          <div className="mt-4 grid grid-cols-2 gap-4">
            {lead.shots.slice(1).map((s) => (
              <Reveal key={s.src} className="panel overflow-hidden">
                <Image
                  src={s.src}
                  alt={s.alt}
                  width={s.w}
                  height={s.h}
                  sizes="(min-width: 768px) 620px, 50vw"
                  className="h-auto w-full"
                />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {rest.map((p) => (
            <Reveal as="article" key={p.id} className="panel tick flex flex-col p-6 md:p-8">
              <span className="tick-b" />
              <div id={p.id} className="flex flex-1 flex-col">
                <Meta p={p} />
                <h3 className="font-display mt-4 text-[1.9rem] font-medium leading-none text-ink">
                  {p.name}
                </h3>
                <p className="mt-4 text-[15.5px] leading-relaxed text-ink">{p.pitch}</p>
                <p className="mt-4 flex-1 text-[14.5px] leading-relaxed text-muted">
                  <span className="text-ink">The hard part. </span>
                  {p.constraint}
                </p>
                <Stats p={p} />
                <Stack p={p} />
                <Links p={p} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Meta({ p }: { p: Project }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[12px] text-muted">
      <span className="inline-flex items-center gap-1.5 text-ink">
        <span
          aria-hidden
          className={`h-1.5 w-1.5 ${p.status === "in progress" ? "border border-accent" : "bg-accent"}`}
        />
        {STATUS[p.status]}
      </span>
      <span>{p.kind}</span>
      <span className="tabular-nums">{p.year}</span>
    </div>
  );
}

function Stats({ p }: { p: Project }) {
  return (
    <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
      {p.stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse">
          <dt className="font-mono text-[12px] text-muted">{s.label}</dt>
          <dd className="font-display text-[1.75rem] leading-none tabular-nums text-ink">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Stack({ p }: { p: Project }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
      {p.stack.map((t) => (
        <li key={t} className="border border-[var(--line)] px-2.5 py-1 font-mono text-[12px] text-muted">
          {t}
        </li>
      ))}
    </ul>
  );
}

function Links({ p }: { p: Project }) {
  if (p.links.length === 0) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-x-6">
      {p.links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noreferrer"
          className="link-sweep inline-flex min-h-11 items-center gap-1.5 font-mono text-[13px] text-ink transition-colors hover:text-accent"
        >
          {l.label} <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      ))}
    </div>
  );
}
