import { awards, education, stack } from "@/lib/content";
import { SectionHead } from "./section";

export function Awards() {
  return (
    <>
      <div className="ramp ramp-up" aria-hidden />
      <section id="awards" className="slab">
        <div className="wrap sect">
          <SectionHead title="Awards" aside="Hackathons and one capture-the-flag." />
          <ul>
            {awards.map((a, i) => (
              <li
                key={a.event}
                className={`grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-baseline gap-x-4 py-4 sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)_6rem] ${i ? "rule-thin" : ""}`}
              >
                <span className="font-display text-xl font-extrabold [font-stretch:112%] sm:text-2xl">{a.place}</span>
                <span className="text-lg font-semibold">{a.event}</span>
                <span className="col-start-2 row-start-2 text-muted sm:col-start-3 sm:row-start-1">{a.note}</span>
                <span className="meta text-right tabular-nums text-accent">{a.prize}</span>
              </li>
            ))}
          </ul>

          <div className="mt-14 grid gap-x-12 gap-y-10 border-t-2 border-fg pt-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <h3 className="meta text-accent">Education</h3>
              <p className="mt-3 text-lg font-semibold">{education.school}</p>
              <p className="text-muted">{education.degree}</p>
              <p className="meta mt-1 tabular-nums">{education.period}</p>
            </div>
            <div>
              <h3 className="meta text-accent">Toolbox</h3>
              <dl className="mt-3 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
                {stack.map((g) => (
                  <div key={g.group}>
                    <dt className="font-semibold">{g.group}</dt>
                    <dd className="mt-1 text-muted">{g.items.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>
      <div className="ramp" aria-hidden />
    </>
  );
}
