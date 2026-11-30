import Image from "next/image";
import { work } from "@/lib/content";
import { Reveal } from "@/components/motion";
import { SectionHead } from "@/components/section-head";
import { ArrowUpRight } from "@/components/icons";

export function Work() {
  return (
    <section id="work" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-[1280px]">
        <SectionHead title="Experience" aside="2023 – now" />

        <div className="border-t border-[var(--line)]">
          {work.map((w) => {
            const live = w.end === null;
            return (
              <Reveal
                as="article"
                key={w.id}
                className="grid grid-cols-1 gap-5 border-b border-[var(--line)] py-9 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <h3 className="font-display text-2xl font-medium text-ink md:text-[1.75rem]">
                    {w.company}
                  </h3>
                  <dl className="mt-3 flex flex-col gap-1 font-mono text-[12px]">
                    <dt className="sr-only">Role</dt>
                    <dd className="text-ink">{w.role}</dd>
                    <dt className="sr-only">Period</dt>
                    <dd className="flex items-center gap-2 tabular-nums text-muted">
                      {live && <span className="h-1.5 w-1.5 bg-accent" aria-hidden />}
                      {w.period}
                    </dd>
                    <dt className="sr-only">Where</dt>
                    <dd className="text-muted">{w.mode}</dd>
                  </dl>
                  {w.link && (
                    <a
                      href={w.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex min-h-11 items-center gap-2 border border-[var(--line-strong)] px-4 font-mono text-[12.5px] text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      {w.link.label} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="md:col-span-8">
                  <p className="text-[15.5px] leading-relaxed text-ink">{w.summary}</p>
                  {w.points.length > 0 && (
                    <ul className="mt-5 flex flex-col gap-3">
                      {w.points.map((p) => (
                        <li key={p} className="flex gap-3 text-[14.5px] leading-relaxed text-muted">
                          <span className="mt-[0.6em] h-px w-3 flex-none bg-accent" aria-hidden />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {w.shots && (
                    <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
                      {w.shots.map((s) => (
                        <figure key={s.src} className="panel tick overflow-hidden">
                          <span className="tick-b" />
                          <Image
                            src={s.src}
                            alt={s.alt}
                            width={s.w}
                            height={s.h}
                            sizes="(min-width: 768px) 22vw, 30vw"
                            className="h-auto w-full"
                          />
                        </figure>
                      ))}
                    </div>
                  )}
                  {w.note && <p className="mt-4 font-mono text-[12px] text-muted">{w.note}</p>}

                  {w.stack.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                      {w.stack.map((t) => (
                        <li
                          key={t}
                          className="border border-[var(--line)] px-2.5 py-1 font-mono text-[12px] text-muted"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
