import { work } from "@/lib/content";
import { DitherImage } from "./dither-image";
import { SectionHead } from "./section";

export function Work() {
  return (
    <section id="work" className="wrap sect">
      <SectionHead
        title="Work"
        aside="Screenshots are printed through the hero's Bayer matrix. Hover, focus or tap one to develop it in colour."
      />
      <ol>
        {work.map((w, i) => {
          const current = w.end === null;
          return (
            <li
              key={w.id}
              id={w.id}
              className={`grid gap-x-10 gap-y-3 py-8 md:grid-cols-[13rem_minmax(0,1fr)] ${
                w.shots ? "xl:grid-cols-[13rem_minmax(0,1fr)_minmax(0,27rem)]" : ""
              } ${i ? "rule-thin" : ""}`}
            >
              <div className="meta">
                <p className="tabular-nums">{current ? "2026 – now" : w.period}</p>
                {!current && <p className="text-muted">{w.mode}</p>}
                {current && (
                  <p className="mt-2">
                    <span className="bg-fg px-1.5 py-0.5 text-bg">Current</span>
                  </p>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[1.75rem] font-extrabold leading-tight [font-stretch:112%]">
                  {w.company}
                </h3>
                {/* Confido: title and start month are still to be confirmed, so it stays plain */}
                {!current && <p className="mt-1 font-semibold text-accent">{w.role}</p>}
                {!current && <p className="mt-3 max-w-[68ch]">{w.summary}</p>}
                {w.points.length > 0 && (
                  <ul className="mt-4 max-w-[68ch] space-y-3">
                    {w.points.map((p) => (
                      <li key={p} className="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-2">
                        <span aria-hidden className="tone-50 mt-[0.55em] size-2" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {w.stack.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
                    {w.stack.map((s) => (
                      <li key={s} className="chip">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
                {w.note && <p className="mt-6 max-w-[68ch]">{w.note}</p>}
                {w.link && (
                  <p className="mt-1">
                    <a href={w.link.href} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center font-semibold">
                      {w.link.label}&nbsp;<span aria-hidden>↗</span>
                    </a>
                  </p>
                )}
              </div>
              {w.shots && (
                <div className="mt-4 grid max-w-[640px] grid-cols-3 content-start gap-3 pr-1.5 sm:gap-5 md:col-start-2 xl:col-start-3 xl:mt-1">
                    {w.shots.map((s) => (
                      <div key={s.src} className="lift">
                        <DitherImage shot={s} sizes="(min-width: 768px) 200px, 30vw" className="face" />
                      </div>
                    ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
