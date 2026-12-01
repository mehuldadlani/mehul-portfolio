import Image from "next/image";
import { projects, type Project } from "@/lib/content";
import { ArrowUpRight } from "@/components/icons";
import { CutoutDrawing } from "@/components/hero";
import { Mark, Marked, Note } from "@/components/markup";
import { TracedPlate } from "@/components/tracing";

function TitleStrip({ p }: { p: Project }) {
  return (
    <dl className="grid grid-cols-3 border-t border-line text-sm">
      <div className="border-r border-line px-4 py-3 md:px-6">
        <dt className="field">Type</dt>
        <dd className="mt-1 font-medium">{p.kind}</dd>
      </div>
      <div className="border-r border-line px-4 py-3 md:px-6">
        <dt className="field">Year</dt>
        <dd className="num mt-1">{p.year}</dd>
      </div>
      <div className="px-4 py-3 md:px-6">
        <dt className="field">Status</dt>
        <dd className={`mt-1 font-medium ${p.status === "in progress" ? "text-accent" : ""}`}>{p.status[0].toUpperCase() + p.status.slice(1)}</dd>
      </div>
    </dl>
  );
}

function Constraint({ text }: { text: string }) {
  return (
    <div className="redline-box p-4">
      <h4 className="flex items-center gap-2 text-[0.95rem] font-semibold text-accent">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M7 1.5 13 12.5H1Z" strokeLinejoin="round" />
        </svg>
        Hard constraint
      </h4>
      <p className="mt-2 text-[0.97rem] leading-relaxed">{text}</p>
    </div>
  );
}

function Stats({ p, mark }: { p: Project; mark?: string }) {
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-4">
      {p.stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse">
          <dt className="mt-1 text-sm text-muted">{s.label}</dt>
          <dd className="num text-4xl font-medium leading-none tracking-tight">{s.label === mark ? <Marked kind="circle">{s.value}</Marked> : s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Links({ p }: { p: Project }) {
  if (!p.links.length) return null;
  return (
    <ul className="flex flex-wrap gap-3">
      {p.links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noreferrer" className="btn">
            {l.label} <ArrowUpRight width={16} height={16} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Body({ p, mark, note }: { p: Project; mark?: string; note?: string }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-[1.08rem] font-medium leading-relaxed">{p.pitch}</p>
      <Constraint text={p.constraint} />
      <div>
        <Stats p={p} mark={mark} />
        {note && <Note>{note}</Note>}
      </div>
      <p className="text-sm text-muted">
        <span className="sr-only">Stack: </span>
        {p.stack.join(", ")}
      </p>
      <Links p={p} />
    </div>
  );
}

/* Plate N2: one phone top pulled apart into the four things notch deals with.
   The layers separate as the plate scrolls in. CSS only; without scroll
   timelines, or with reduced motion, it is simply drawn exploded. */
const layers = ["Display", "Cutout (notch, hole-punch or Dynamic Island)", "Origin rect, reported by notch", "Your overlay, anchored to it"];
const slab = (cy: number, hw = 104, hh = 26) => `M${150 - hw} ${cy}L150 ${cy - hh}L${150 + hw} ${cy}L150 ${cy + hh}Z`;
const layerY = [150, 112, 74, 36];

function Exploded() {
  return (
    <figure data-qa="exploded" className="exploded mb-6 border border-line px-3 py-4 md:px-6">
      <div className="grid items-center gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="relative">
          <svg viewBox="0 0 300 184" className="block h-auto w-full text-ink" role="img" aria-label="Exploded view of a phone top: display, cutout, origin rect and overlay, stacked">
            <g fill="var(--surface)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
              <g className="xp-layer" style={{ "--n": 0 } as React.CSSProperties}>
                <path d={slab(layerY[0])} vectorEffect="non-scaling-stroke" />
              </g>
              <g className="xp-layer" style={{ "--n": 1 } as React.CSSProperties}>
                <path d={slab(layerY[1])} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
                <path d={slab(layerY[1], 30, 7.5)} fill="currentColor" stroke="none" />
              </g>
              <g className="xp-layer" style={{ "--n": 2 } as React.CSSProperties} stroke="var(--accent)">
                <path d={slab(layerY[2], 44, 11)} vectorEffect="non-scaling-stroke" />
                <path d={`M141 ${layerY[2]}h18M150 ${layerY[2] - 9}v18`} fill="none" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
              </g>
              <g className="xp-layer" style={{ "--n": 3 } as React.CSSProperties}>
                <path d={slab(layerY[3], 70, 17.5)} vectorEffect="non-scaling-stroke" />
                <path d={`M150 ${layerY[3]}v${layerY[2] - layerY[3] - 12}`} fill="none" stroke="var(--accent)" strokeWidth="1.25" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
              </g>
            </g>
            <g fill="none" stroke="currentColor" strokeWidth="1">
              <path className="xp-lead" pathLength={1} d={`M254 ${layerY[0]}H282`} />
              <path className="xp-lead" pathLength={1} d={`M254 ${layerY[1]}H282`} />
              <path className="xp-lead" pathLength={1} d={`M194 ${layerY[2]}H282`} />
              <path className="xp-lead" pathLength={1} d={`M220 ${layerY[3]}H282`} />
            </g>
          </svg>
          {layerY.map((y, i) => (
            <span key={y} aria-hidden className="num absolute right-0 -translate-y-1/2 text-xs font-bold leading-none" style={{ top: `${(y / 184) * 100}%` }}>
              {i + 1}
            </span>
          ))}
        </div>
        <ol className="space-y-1.5 text-sm leading-snug">
          {layers.map((l, i) => (
            <li key={l} data-qa="exploded-label" className="grid grid-cols-[1.25rem_1fr]">
              <span className="num text-xs font-bold leading-[1.6]" aria-hidden>
                {i + 1}
              </span>
              <span>{l}</span>
            </li>
          ))}
        </ol>
      </div>
      <figcaption data-qa="exploded-caption" className="num mt-4 text-xs text-faint">
        Plate N2. Exploded view. Not to scale. No screws were harmed.
      </figcaption>
    </figure>
  );
}

const steps = ["Finds roles", "Adversarial persona panel", "Reviewed shortlist", "You apply"];

export function Projects() {
  const [openarc, notch, applyos] = ["openarc", "notch", "applyos"].map((id) => projects.find((p) => p.id === id)!);

  return (
    <section id="projects">
      <div className="wrap py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="font-display text-6xl font-bold leading-none tracking-[-0.02em] md:text-8xl">Projects</h2>
          <p className="max-w-sm text-muted">Three drawings from the side desk. Each one states the constraint that made it hard.</p>
        </div>

        <article id={openarc.id} className="sheet paper mt-12">
          <div className="grid gap-8 p-4 md:p-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <TracedPlate
                caption={
                  <>
                    <span className="num">Plate 1.</span> {openarc.shots[0].alt}
                  </>
                }
                notes={[
                  "Sidebar: Favorites, pinned tabs and Today tabs.",
                  "Web content. WebKit by default; Chromium sits behind the same engine protocol, for Chrome extensions.",
                  `Under all of it: every behaviour lives in a plain Swift library with no UI and no engine. ${openarc.stats[0].value} built, ${openarc.stats[1].value} tests, run without a window.`,
                ]}
              >
                <Image
                  src={openarc.shots[0].src}
                  alt={openarc.shots[0].alt}
                  width={openarc.shots[0].w}
                  height={openarc.shots[0].h}
                  sizes="(min-width: 1024px) 56vw, 92vw"
                  className="plate h-auto w-full"
                />
              </TracedPlate>
              <ul className="mt-5 grid grid-cols-2 gap-4 md:gap-5">
                {openarc.shots.slice(1).map((s, n) => (
                  <li key={s.src}>
                    <figure>
                      <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 1024px) 28vw, 46vw" className="plate h-auto w-full" />
                      <figcaption className="mt-2 text-sm text-faint">
                        <span className="num">Plate {n + 2}.</span> {s.alt}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5">
              <div className="mb-6 flex items-center gap-4">
                <Image src="/work/openarc-icon.png" alt="" width={56} height={56} className="h-14 w-14" />
                <h3 className="font-display text-5xl font-bold leading-none md:text-6xl">{openarc.name}</h3>
              </div>
              <Body p={openarc} />
            </div>
          </div>
          <TitleStrip p={openarc} />
        </article>

        <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-start">
          <article id={notch.id} className="sheet paper flex flex-col">
            <div className="flex-1 p-4 md:p-8">
              <h3 className="font-display text-5xl font-bold leading-none">{notch.name}</h3>
              <figure className="mb-4 mt-6 border border-line px-3 py-4 md:px-6">
                <CutoutDrawing className="block h-auto w-full text-ink" />
              </figure>
              <Exploded />
              <Body p={notch} mark="dependencies" note="zero. suspicious. verified." />
            </div>
            <TitleStrip p={notch} />
          </article>

          <article id={applyos.id} className="sheet paper flex flex-col">
            <div className="flex-1 p-4 md:p-8">
              <h3 className="font-display text-5xl font-bold leading-none">{applyos.name}</h3>
              <ol className="my-6 flex flex-wrap items-center gap-x-2 gap-y-2 border border-line p-3 pb-5 text-sm font-medium md:p-5" aria-label="How ApplyOS works">
                {steps.map((s, i) => (
                  <li key={s} className="flex items-center gap-2">
                    {i > 0 && (
                      <svg width="22" height="10" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
                        <path d="M0 5h20M16 1l4 4-4 4" />
                      </svg>
                    )}
                    <span className={`relative border px-2.5 py-1.5 ${i === steps.length - 1 ? "border-accent text-accent" : "border-line"}`}>
                      {s}
                      {i === steps.length - 1 && <Mark kind="arrow" />}
                    </span>
                  </li>
                ))}
              </ol>
              <Note className="!-mt-3 mb-5">human still required. good.</Note>
              <Body p={applyos} />
            </div>
            <TitleStrip p={applyos} />
          </article>
        </div>
      </div>
    </section>
  );
}
