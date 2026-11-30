import { profile, projects, type Project } from "@/lib/content";
import { ShotGallery } from "@/components/shot-gallery";
import { blurFor } from "@/lib/shots";
import { NotchDemo } from "@/components/notch-demo";
import { ArrowDown, ArrowUpRight } from "@/components/icons";

const statusLabel: Record<Project["status"], string> = {
  live: "Live",
  released: "Released",
  "in progress": "In progress",
};

const galleryLabels: Record<string, string[]> = {
  openarc: ["Sidebar", "Command Bar", "Split view"],
};

function Spec({ p }: { p: Project }) {
  const wide = p.shots.length > 0;
  return (
    <article
      id={p.id}
      aria-labelledby={`${p.id}-h`}
      className="grid gap-x-10 gap-y-8 border-b border-line py-10 last:border-b-0 md:py-14 lg:grid-cols-12"
    >
      <header className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
        <h3
          id={`${p.id}-h`}
          className="h-display text-[3.5rem] font-extrabold leading-[0.9] tracking-normal sm:text-[clamp(3.25rem,6vw,5rem)]"
        >
          {p.name}
        </h3>
        <dl className="mt-6 grid grid-cols-[5.5rem_1fr] gap-y-2 text-[1.0625rem]">
          <dt className="text-faint">Status</dt>
          <dd className="flex items-center gap-2.5 font-semibold">
            <span className="led" data-state={p.status} />
            {statusLabel[p.status]}
          </dd>
          <dt className="text-faint">Type</dt>
          <dd>{p.kind}</dd>
          <dt className="text-faint">Year</dt>
          <dd className="tabular-nums">{p.year}</dd>
          <dt className="text-faint">Built in</dt>
          <dd>{p.stack.join(", ")}</dd>
        </dl>

        {p.links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2.5">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn btn-ghost">
                {l.label} <ArrowUpRight />
              </a>
            ))}
          </div>
        )}
      </header>

      <div className="lg:col-span-8">
        {wide && <ShotGallery shots={p.shots.map((s) => ({ ...s, blur: blurFor(s.src) }))} labels={galleryLabels[p.id] ?? p.shots.map((s) => s.alt)} />}

        <div className={`grid gap-x-10 gap-y-8 ${wide ? "mt-9" : ""} ${p.id === "notch" ? "md:grid-cols-2" : ""}`}>
          {p.id === "notch" && <NotchDemo cv={profile.cv} />}
          <div>
            <p className="max-w-[40ch] text-[1.375rem] font-medium leading-snug tracking-[-0.015em] sm:text-[1.625rem]">
              {p.pitch}
            </p>
            <h4 className="mt-7 text-[1.0625rem] font-bold">The hard part</h4>
            <p className="mt-1.5 max-w-[64ch] text-[1.0625rem] leading-relaxed text-muted">
              {p.constraint}
            </p>
          </div>
        </div>

        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5 border-t border-line pt-6">
          {p.stats.map((s) => (
            <div key={s.label}>
              <dd className="dot text-[3rem] leading-none sig-num sm:text-[4rem]">{s.value}</dd>
              <dt className="mt-1.5 text-[1.0625rem] text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-h" className="theme-dark">
      <div className="wrap pb-12 pt-20 md:pb-20 md:pt-28">
        <div className="grid items-end gap-x-10 gap-y-6 pb-10 md:pb-14 lg:grid-cols-12">
          <h2 id="projects-h" className="h-section lg:col-span-8">
            Projects
          </h2>
          <p className="max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted lg:col-span-4 lg:pb-2 lg:text-lg">
            Three things I build on my own time: a Mac browser, a Flutter plugin and an agent tool.
            Each one lists what it is, why it was hard and what is measurable.
          </p>
        </div>

        {/* index: the whole section in one scan */}
        <ul className="mb-6 border-t-2 border-fg md:mb-10">
          {projects.map((p) => (
            <li key={p.id} className="border-b border-line">
              <a
                href={`#${p.id}`}
                className="row-link grid min-h-14 grid-cols-[1fr_auto] items-center gap-x-6 px-1 py-2 md:grid-cols-[14rem_1fr_9rem_4rem_auto] md:px-3"
              >
                <span className="text-xl font-bold tracking-[-0.02em] md:text-2xl">{p.name}</span>
                <span className="hidden text-[1.0625rem] text-muted md:block">{p.kind}</span>
                <span className="hidden items-center gap-2.5 text-[1.0625rem] md:flex">
                  <span className="led" data-state={p.status} />
                  {statusLabel[p.status]}
                </span>
                <span className="data hidden text-muted md:block">{p.year}</span>
                <span className="flex items-center gap-3 text-muted">
                  <span className="text-[0.9375rem] md:hidden">{p.kind}</span>
                  <ArrowDown />
                </span>
              </a>
            </li>
          ))}
        </ul>

        {projects.map((p) => (
          <Spec key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}
