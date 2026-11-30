import Image from "next/image";
import { blurFor } from "@/lib/shots";
import { profile, work } from "@/lib/content";
import { ArrowUpRight } from "@/components/icons";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-h" className="theme-paper">
      <div className="wrap pb-20 pt-8 md:pb-28 md:pt-12">
        <div className="grid items-end gap-x-10 gap-y-6 lg:grid-cols-12">
          <h2 id="work-h" className="h-section lg:col-span-6">
            Work
          </h2>
          <p className="max-w-[58ch] text-[1.0625rem] leading-relaxed text-muted lg:col-span-6 lg:pb-2 lg:text-xl lg:leading-relaxed">
            {profile.bio}
          </p>
        </div>

        <ol className="mt-10 border-t-2 border-fg md:mt-14">
          {work.map((w) => {
            const current = w.end === null;
            return (
              <li
                key={w.id}
                id={`work-${w.id}`}
                className="grid gap-x-8 gap-y-4 border-b border-line py-7 md:grid-cols-12 md:py-9"
              >
                <div className="md:col-span-5 lg:col-span-4">
                  <p className="data flex items-center gap-2.5 text-muted">
                    {current && <span className="led" />}
                    {w.period}
                  </p>
                  <h3 className="h-display mt-2 text-[2.25rem] font-extrabold leading-none tracking-[0.01em] sm:text-[clamp(2.5rem,4.2vw,3rem)]">
                    {w.company}
                  </h3>
                  {current ? (
                    <p className="mt-3 text-[1.0625rem]">
                      <span className="hl font-semibold">Current</span>
                      <span className="ml-2 text-muted">{w.mode}</span>
                    </p>
                  ) : (
                    <p className="mt-3 text-[1.0625rem] font-semibold">
                      {w.role}
                      <span className="mt-0.5 block font-normal text-muted">{w.mode}</span>
                    </p>
                  )}
                </div>

                <div className="md:col-span-7 lg:col-span-8">
                  <p className="max-w-[58ch] text-xl font-medium leading-snug tracking-[-0.01em] sm:text-2xl">
                    {w.summary}
                  </p>

                  {w.points.length > 0 && (
                    <ul className="mt-5 grid max-w-[68ch] gap-3 text-[1.0625rem] leading-relaxed text-muted">
                      {w.points.map((p) => (
                        <li key={p} className="grid grid-cols-[1rem_1fr] gap-2">
                          <span className="mt-[0.7em] h-1.5 w-1.5 rounded-full bg-fg" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}

                  {w.stack.length > 0 && (
                    <p className="data mt-5 text-muted">{w.stack.join("  /  ")}</p>
                  )}

                  {w.shots && (
                    <div className="mt-7 grid max-w-[40rem] grid-cols-3 gap-3 sm:gap-5">
                      {w.shots.map((s) => (
                        <Image
                          key={s.src}
                          src={s.src}
                          alt={s.alt}
                          width={s.w}
                          height={s.h}
                          sizes="(min-width: 768px) 200px, 30vw"
                        placeholder={blurFor(s.src) ? "blur" : "empty"}
                        blurDataURL={blurFor(s.src)}
                          className="h-auto w-full rounded-[14px] border border-line sm:rounded-[22px]"
                        />
                      ))}
                    </div>
                  )}

                  {w.link && (
                    <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <a
                        href={w.link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="btn border-fg bg-fg text-bg hover:opacity-85"
                      >
                        {w.link.label} <ArrowUpRight />
                      </a>
                      {w.note && (
                        <p className="max-w-[44ch] text-[0.9375rem] text-muted">{w.note}</p>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
