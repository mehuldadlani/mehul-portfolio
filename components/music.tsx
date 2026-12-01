import Image from "next/image";
import type { Album, Music, Ranked } from "@/lib/live";
import { Ago } from "@/components/clock";
import { Ticker, dateIST } from "@/components/live";

const n = new Intl.NumberFormat("en-IN");
const playsText = (p: number) => `${n.format(p)} ${p === 1 ? "play" : "plays"}`;

function Cover({ src, alt, size, className = "" }: { src: string | null; alt: string; size: number; className?: string }) {
  return src ? (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      sizes={`${size}px`}
      className={`aspect-square rounded-lg border border-white/10 bg-[#050505] object-cover ${className}`}
    />
  ) : (
    <span aria-hidden className={`lcd block aspect-square ${className}`} />
  );
}

/* Last scrobble on a deck: cover, LED line, level meter, and the album
   of the week beside it. The meter only moves if Last.fm reported a
   track playing at the last check. */
export function Deck({ music }: { music: Music }) {
  const { last, week } = music;
  if (!last && !week) return null;
  return (
    <div className="mt-16 md:mt-24" data-qa="deck">
      <h3 className="text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
        {last?.playing ? "Now playing" : "Last played"}
      </h3>
      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        {last && (
          <div className={`faceplate theme-device grid gap-4 p-2 sm:grid-cols-[11rem_minmax(0,1fr)] ${week ? "lg:col-span-7" : "lg:col-span-12"}`}>
            <Cover
              src={last.art}
              alt={last.album ? `Cover of ${last.album}` : `Cover for ${last.track}`}
              size={176}
              className="w-28 sm:w-full"
            />
            <div className="flex min-w-0 flex-col gap-3 pb-2 sm:py-1 sm:pr-2">
              <p className="lcd flex min-h-12 items-center text-[1.3125rem] leading-tight sm:text-[1.5rem]">
                <Ticker text={`${last.track} - ${last.artist}`} />
              </p>
              <dl className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 px-2 text-[0.9375rem]">
                {last.album && (
                  <>
                    <dt className="text-muted">Album</dt>
                    <dd className="font-medium [overflow-wrap:anywhere]">{last.album}</dd>
                  </>
                )}
                <dt className="text-muted">Source</dt>
                <dd className="data flex flex-wrap items-center gap-x-2">
                  {last.href ? (
                    <a href={last.href} target="_blank" rel="noreferrer" className="link -my-1 inline-flex min-h-7 items-center">
                      Last.fm
                    </a>
                  ) : (
                    "Last.fm"
                  )}
                  <span className="text-muted">
                    {last.playing ? (
                      "playing at the last check"
                    ) : last.at ? (
                      <Ago at={last.at} fallback={dateIST(last.at)} />
                    ) : null}
                  </span>
                </dd>
                <dt className="text-muted">Level</dt>
                <dd>
                  <span className="meter" data-on={last.playing} aria-hidden>
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="sr-only">{last.playing ? "Playing" : "Idle"}</span>
                </dd>
              </dl>
            </div>
          </div>
        )}
        {week && (
          <div className={`faceplate theme-device flex items-center gap-4 p-2 sm:gap-5 ${last ? "lg:col-span-5" : "lg:col-span-12"}`}>
            <Cover src={week.art} alt={`Cover of ${week.name}`} size={176} className="w-28 flex-none sm:w-44" />
            <p className="min-w-0 py-1 pr-2 text-[0.9375rem]">
              <span className="text-muted">Album of the week</span>
              <span className="mt-1 block text-xl font-bold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere]">
                {week.name}
              </span>
              <span className="block text-muted">{week.artist}</span>
              <span className="data mt-2 block">{playsText(week.plays)}, last 7 days</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Chart({ title, rows }: { title: string; rows: Ranked[] }) {
  const max = Math.max(...rows.map((r) => r.plays));
  return (
    <div>
      <h4 className="border-b-2 border-fg pb-3 text-xl font-bold tracking-[-0.02em]">{title}</h4>
      <ol>
        {rows.map((r, i) => (
          <li
            key={`${r.name}-${i}`}
            className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b border-line pb-2.5 pt-3"
          >
            <span className="dot text-[1.125rem] leading-none text-muted">{i + 1}</span>
            <span className="min-w-0 text-[1.0625rem] font-semibold leading-snug [overflow-wrap:anywhere]">
              {r.name}
              {r.by && <span className="ml-2 font-normal text-muted">{r.by}</span>}
            </span>
            <span className="data">{n.format(r.plays)}</span>
            <span aria-hidden className="bar col-span-2 col-start-2 mt-2">
              <span style={{ width: `${Math.max(2, (r.plays / max) * 100)}%` }} />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Covers({ albums }: { albums: Album[] }) {
  return (
    <ul className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
      {albums.map((a) => (
        <li key={`${a.name}-${a.artist}`} className="min-w-0 text-[0.875rem] leading-snug">
          <Cover src={a.art} alt={`Cover of ${a.name}`} size={220} className="w-full" />
          <span className="mt-2 block font-semibold [overflow-wrap:anywhere]">{a.name}</span>
          <span className="block text-muted [overflow-wrap:anywhere]">{a.artist}</span>
        </li>
      ))}
    </ul>
  );
}

/* Top tracks and artists, last 30 days, with play counts from Last.fm. */
export function Rotation({ music }: { music: Music }) {
  const { tracks, artists, albums } = music;
  if (!tracks.length && !artists.length) return null;
  return (
    <div className="mt-16 md:mt-24" data-qa="rotation">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-[2rem] font-extrabold leading-none tracking-[-0.04em]">Heavy rotation</h3>
        <p className="data text-muted">Last 30 days, plays counted by Last.fm</p>
      </div>
      <div className="mt-6 grid gap-x-10 gap-y-10 lg:grid-cols-2">
        {tracks.length > 0 && <Chart title="Tracks" rows={tracks} />}
        {artists.length > 0 && <Chart title="Artists" rows={artists} />}
      </div>
      {albums.length > 0 && <Covers albums={albums} />}
    </div>
  );
}
