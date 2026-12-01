import { awards, education, stack } from "@/lib/content";

export function Awards() {
  return (
    <section id="awards" aria-labelledby="awards-h" className="theme-paper">
      <div className="wrap py-20 md:py-28">
        <h2 id="awards-h" className="h-section">
          Awards
        </h2>

        <ol className="mt-10 border-t-2 border-fg md:mt-14">
          {awards.map((a) => (
            <li
              key={a.event}
              className="grid grid-cols-[5.75rem_1fr_auto] items-baseline gap-x-4 border-b border-line py-4 sm:grid-cols-[10rem_1fr_auto] md:py-5"
            >
              <span className="dot text-[1.25rem] uppercase leading-none sm:text-[2.25rem]">
                {a.place}
              </span>
              <span className="text-[1.375rem] font-bold leading-tight tracking-[-0.025em] sm:text-[2rem]">
                {a.event}
                {a.note && (
                  <span className="block text-[1.0625rem] font-normal tracking-normal text-muted sm:ml-3 sm:inline">
                    {a.note}
                  </span>
                )}
              </span>
              <span className="text-right text-[1.0625rem] font-semibold tabular-nums sm:text-xl">
                {a.prize ? <span className="hl">{a.prize}</span> : null}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-x-10 gap-y-12 md:mt-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-[2rem] font-extrabold leading-none tracking-[-0.04em]">Education</h2>
            <p className="mt-4 text-xl font-semibold">{education.school}</p>
            <p className="mt-1 text-[1.0625rem] text-muted">{education.degree}</p>
            <p className="data mt-2 text-muted">{education.period}</p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="text-[2rem] font-extrabold leading-none tracking-[-0.04em]">Stack</h2>
            <ul className="mt-4 grid border-t-2 border-fg sm:grid-cols-2 sm:gap-x-10">
              {stack.map((g) => (
                <li key={g.group} className="border-b border-line py-5">
                  <h3 className="text-xl font-bold tracking-[-0.02em]">{g.group}</h3>
                  <p className="mt-1.5 text-[1.0625rem] leading-snug text-muted">{g.proof}</p>
                  <ul className="mt-3.5 flex flex-wrap gap-1.5">
                    {g.items.map((i) => (
                      <li key={i} className="data rounded-[5px] border border-line-strong px-2 py-1 leading-none">
                        {i}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
