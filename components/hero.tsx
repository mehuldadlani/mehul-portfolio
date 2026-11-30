import { profile } from "@/lib/content";
import { Clock } from "@/components/clock";
import { HeroControls } from "@/components/hero-controls";
import { LcdLog } from "@/components/lcd-log";
import { NameFx } from "@/components/name-fx";
import { ReceiptButton } from "@/components/receipt-button";
import { ArrowUpRight } from "@/components/icons";

const NAME_ID = "name";
const city = profile.location.split(",")[0];

function Letters({ word, offset }: { word: string; offset: number }) {
  return (
    <>
      {[...word].map((ch, i) => (
        <span
          key={i}
          className="ch"
          data-ch={ch.toUpperCase()}
          style={{ "--i": offset + i } as React.CSSProperties}
        >
          {ch}
        </span>
      ))}
    </>
  );
}

export function Hero() {
  return (
    <section id="top" className="theme-dark relative overflow-clip pt-[5.75rem] md:pt-28">
      <div className="wrap">
        <h1 id={NAME_ID} className="name -ml-[0.04em] touch-pan-y" aria-label={profile.name}>
          <span aria-hidden>
            <Letters word={profile.first} offset={0} />
            <span className="sp" />
            <br />
            <Letters word={profile.last} offset={profile.first.length} />
          </span>
        </h1>
        <NameFx targetId={NAME_ID} />

        <div className="mt-5 grid gap-7 pb-10 md:mt-12 md:pb-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="max-w-[22ch] text-[1.5rem] font-semibold leading-[1.12] tracking-[-0.025em] sm:text-[2rem] lg:text-[2.6rem]">
              {profile.role} at{" "}
              <span className="sig whitespace-nowrap">{profile.current}</span>. I build
              products end to end: mobile, native and the release train behind them.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-8">
              <a href={profile.cv} target="_blank" rel="noreferrer" className="btn btn-signal">
                Résumé <ArrowUpRight />
              </a>
              <a href={`mailto:${profile.email}`} className="btn btn-ghost">
                {profile.email}
              </a>
              <ReceiptButton className="btn btn-ghost w-full sm:hidden" />
            </div>
            <p className="mt-5 hidden flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] text-muted sm:flex">
              <a href={profile.github} target="_blank" rel="noreferrer" className="link py-2">
                GitHub
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link py-2">
                LinkedIn
              </a>
              <a href="#work" className="link py-2">
                Work history
              </a>
              <ReceiptButton className="link py-2" />
            </p>
          </div>

          <div className="max-w-[26rem] lg:col-span-5 lg:max-w-none xl:col-span-4 xl:col-start-9">
            <div className="faceplate theme-device p-2">
              <dl className="lcd grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 px-4 py-4 text-[1.125rem] leading-tight sm:px-5 sm:text-[1.3125rem]">
                <dt>Now</dt>
                <dd>{profile.current}</dd>
                <dt>Loc</dt>
                <dd>{city}</dd>
                <dt>IST</dt>
                <dd>
                  <Clock fallback="UTC+5:30" />
                </dd>
                <dt>Log</dt>
                <LcdLog />
              </dl>
              <HeroControls targetId={NAME_ID} />
            </div>
            <p className="mt-3 px-1 text-[0.875rem] text-faint">
              Turn the dial to reweigh the name. It has an end stop. Try it.
              <span className="hidden lg:inline"> Or run a pointer over the letters.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
