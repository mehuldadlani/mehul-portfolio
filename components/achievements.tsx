import { awards, education, stack } from "@/lib/content";
import { Reveal } from "@/components/motion";
import { SectionHead } from "@/components/section-head";

export function Achievements() {
  return (
    <section id="awards" className="border-t border-[var(--line)] px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <SectionHead title="Awards" aside="hackathons and CTFs" />
          <Reveal as="div">
            <ul className="border-t border-[var(--line)]">
              {awards.map((a) => (
                <li
                  key={a.event}
                  className="grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-4 border-b border-[var(--line)] py-4"
                >
                  <span className="font-mono text-[12px] text-accent">{a.place}</span>
                  <span className="flex flex-col">
                    <span className="text-[15.5px] text-ink">{a.event}</span>
                    {a.note && <span className="font-mono text-[12px] text-muted">{a.note}</span>}
                  </span>
                  <span className="font-mono text-[13px] tabular-nums text-ink">{a.prize ?? ""}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="lg:col-span-5 lg:border-l lg:border-[var(--line)] lg:pl-10">
          <h2 className="font-display text-[clamp(1.6rem,3vw,2.1rem)] font-medium leading-none text-ink">
            Education
          </h2>
          <p className="mt-5 text-[15.5px] text-ink">{education.school}</p>
          <p className="mt-1 font-mono text-[12.5px] text-muted">
            {education.degree}, <span className="tabular-nums">{education.period}</span>
          </p>

          <h2 className="font-display mt-12 text-[clamp(1.6rem,3vw,2.1rem)] font-medium leading-none text-ink">
            Toolkit
          </h2>
          <dl className="mt-5 flex flex-col gap-4">
            {stack.map((s) => (
              <div key={s.group} className="grid grid-cols-[8.5rem_1fr] gap-3">
                <dt className="font-mono text-[12px] text-muted">{s.group}</dt>
                <dd className="text-[14.5px] leading-relaxed text-ink">{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
