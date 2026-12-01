import { projects, type Project } from "@/lib/content";
import { DitherImage } from "./dither-image";
import { SectionHead } from "./section";

const STATUS: Record<Project["status"], string> = {
  released: "Released",
  live: "Live",
  "in progress": "In progress",
};

function Head({ p }: { p: Project }) {
  return (
    <>
      <p className="meta flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="bg-fg px-1.5 py-0.5 text-bg">{STATUS[p.status]}</span>
        <span>
          {p.kind}, {p.year}
        </span>
      </p>
      <h3 className="display mt-3 text-[clamp(2rem,4vw,3rem)] [text-transform:none]">{p.name}</h3>
    </>
  );
}

function Stats({ p }: { p: Project }) {
  return (
    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
      {p.stats.map((s) => (
        <div key={s.label}>
          <dd className="receipt-num !text-[2.25rem]">{s.value}</dd>
          <dt className="meta mt-1">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}

function Tail({ p }: { p: Project }) {
  return (
    <>
      <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Stack">
        {p.stack.map((s) => (
          <li key={s} className="chip">
            {s}
          </li>
        ))}
      </ul>
      {p.links.length > 0 && (
        <p className="mt-5 flex flex-wrap gap-x-6">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center font-semibold">
              {l.label}&nbsp;<span aria-hidden>↗</span>
            </a>
          ))}
        </p>
      )}
    </>
  );
}

/* The three cutouts notch handles, drawn as 1-bit pictograms. */
function Cutouts() {
  return (
    <div aria-hidden className="flex gap-3">
      {["M9 2h14v3a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3z", "M16 4a2.5 2.5 0 1 1 0 5a2.5 2.5 0 0 1 0-5z", "M10 4h12a2.5 2.5 0 0 1 0 5h-12a2.5 2.5 0 0 1 0-5z"].map((d) => (
        <svg key={d} viewBox="0 0 32 40" className="h-[4.5rem] w-14 border-2 border-fg">
          <rect width="32" height="40" className="fill-tint" />
          <path d={d} className="fill-[var(--c0)]" />
        </svg>
      ))}
    </div>
  );
}

export function Projects() {
  const [openarc, ...rest] = projects;
  const [hero, ...more] = openarc.shots;
  return (
    <section id="projects" className="wrap sect !pt-0">
      <SectionHead title="Projects" aside="A browser, a plugin and a work in progress." />

      <article id={openarc.id} className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <Head p={openarc} />
          <p className="mt-4 text-[1.2rem] font-medium leading-snug">{openarc.pitch}</p>
          <p className="mt-4">{openarc.constraint}</p>
          <Stats p={openarc} />
          <Tail p={openarc} />
        </div>
        <div className="min-w-0 pr-1.5">
          <div className="lift w-full">
            <DitherImage shot={hero} sizes="(min-width: 1024px) 720px, 94vw" className="face" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-5">
            {more.map((s) => (
              <div key={s.src} className="lift">
                <DitherImage shot={s} sizes="(min-width: 1024px) 350px, 46vw" className="face" />
              </div>
            ))}
          </div>
        </div>
      </article>

      <div className="mt-14 grid gap-x-12 gap-y-12 border-t-2 border-fg pt-10 lg:grid-cols-2">
        {rest.map((p) => (
          <article key={p.id} id={p.id} className="flex flex-col">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
              <div>
                <Head p={p} />
              </div>
              {p.id === "notch" && <Cutouts />}
            </div>
            <p className="mt-4 text-[1.2rem] font-medium leading-snug">{p.pitch}</p>
            <p className="mt-4">{p.constraint}</p>
            <Stats p={p} />
            <Tail p={p} />
          </article>
        ))}
      </div>
    </section>
  );
}
