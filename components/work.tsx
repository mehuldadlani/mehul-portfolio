import Image from "next/image";
import { work } from "@/lib/content";
import { ArrowUpRight } from "@/components/icons";
import { Mark, Note, markPhrase } from "@/components/markup";
import { MarkupChip } from "@/components/markup-chip";
import { Coffee } from "@/components/coffee";

/* revision symbols on a drawing are triangles with the letter inside */
function RevMark({ letter, current }: { letter: string; current: boolean }) {
  return (
    <span className="relative inline-grid h-12 w-12 place-items-center" aria-hidden>
      <svg viewBox="0 0 48 48" className="absolute inset-0" fill={current ? "var(--redline)" : "none"} stroke={current ? "var(--redline)" : "currentColor"} strokeWidth="1.5">
        <path d="M24 5 45 43H3Z" strokeLinejoin="round" />
      </svg>
      <span className="num relative top-[7px] text-sm font-bold">{letter}</span>
    </span>
  );
}

export function Work() {
  return (
    <section id="work" className="paper relative overflow-clip">
      <div className="wrap py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="font-display text-6xl font-bold leading-none tracking-[-0.02em] md:text-8xl">Work</h2>
          <Coffee />
          <MarkupChip />
          <p className="max-w-sm text-muted">Revision history, newest first. Each job is a revision of the same drawing.</p>
        </div>

        <div className="mt-10 hidden grid-cols-[5rem_13rem_1fr] border-y border-line py-2.5 lg:grid" aria-hidden>
          <span className="field">Rev</span>
          <span className="field">Date</span>
          <span className="field">Description</span>
        </div>

        <ol className="mt-8 lg:mt-0">
          {work.map((w, i) => {
            const letter = String.fromCharCode(64 + work.length - i);
            const current = w.end === null;
            return (
              <li key={w.id} id={w.id} className="relative grid gap-x-0 gap-y-3 border-b border-line py-8 lg:grid-cols-[5rem_13rem_1fr] lg:grid-rows-[auto_1fr] lg:py-10">
                {current && <Mark kind="cloud" />}
                <div className="flex items-center gap-4 lg:block">
                  <RevMark letter={letter} current={current} />
                  <span className="sr-only">Revision {letter}</span>
                  <p className="num text-sm text-muted lg:hidden">{w.period}</p>
                </div>
                <div className="hidden lg:block">
                  <p className="num pt-1 text-sm">{w.period}</p>
                  <p className="mt-1.5 max-w-[11rem] text-sm text-faint">{w.mode}</p>
                </div>
                <div className="lg:col-start-3 lg:row-span-2 lg:row-start-1">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h3 className="font-display text-3xl font-bold leading-none md:text-4xl">{w.company}</h3>
                    {current ? (
                      <span className="text-[0.95rem] font-semibold text-accent">Current revision</span>
                    ) : (
                      <span className="text-[0.95rem] text-muted">{w.role}</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-faint lg:hidden">{w.mode}</p>
                  <p className="mt-4 max-w-[62ch] text-[1.05rem] font-medium leading-relaxed">{w.summary}</p>

                  {w.points.length > 0 && (
                    <ul className="mt-4 max-w-[68ch] space-y-3 text-muted">
                      {w.points.map((p) => (
                        <li key={p} className="grid grid-cols-[1.25rem_1fr]">
                          <span aria-hidden className="mt-[0.72em] h-px w-2.5 bg-current" />
                          <span>
                            {markPhrase(p, "weeks to hours", "underline")}
                            {p.includes("weeks to hours") && <Note className="!mt-4">this one. lead with this.</Note>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {w.shots && (
                    <ul className="mt-7 flex gap-3 md:gap-5">
                      {w.shots.map((s, n) => (
                        <li key={s.src} className="w-1/3 max-w-[188px]">
                          <figure>
                            <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 768px) 188px, 30vw" className="plate h-auto w-full" />
                            <figcaption className="num mt-2 text-xs text-faint">
                              Plate {letter}
                              {n + 1}
                            </figcaption>
                          </figure>
                        </li>
                      ))}
                    </ul>
                  )}

                  {(w.stack.length > 0 || w.link) && (
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                      {w.stack.length > 0 && (
                        <p className="text-sm text-muted">
                          <span className="sr-only">Stack: </span>
                          {w.stack.join(", ")}
                        </p>
                      )}
                      {w.link && (
                        <a href={w.link.href} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent">
                          {w.link.label} <ArrowUpRight width={16} height={16} aria-hidden />
                        </a>
                      )}
                    </div>
                  )}
                  {w.note && <p className="mt-2 max-w-[62ch] text-sm text-faint">{w.note}</p>}
                </div>
                {/* from lg the note sits in the free gutter under the date */}
                {current && <Note className="!mt-0 lg:col-start-2 lg:row-start-2 lg:max-w-[11rem]">latest rev. ask him in person.</Note>}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
