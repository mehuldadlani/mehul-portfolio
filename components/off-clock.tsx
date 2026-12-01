import { offClock, profile, work } from "@/lib/content";
import { lastActivity, notchVersion, nowPlaying } from "@/lib/live";
import { ArrowUpRight } from "@/components/icons";
import { LocalTime } from "@/components/measure";
import { ScaleStamp } from "@/components/scale-stamp";

/* "30 Nov 2026": unambiguous, and nothing a phone-number detector could mistake */
const day = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const currentRev = String.fromCharCode(64 + work.length);

function Row({ label, meta, children }: { label: string; meta?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div data-qa="log-row" className="grid gap-x-6 gap-y-1 border-b border-line-soft py-3.5 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto] sm:items-baseline">
      <dt className="field">{label}</dt>
      <dd className="min-w-0 font-medium [overflow-wrap:anywhere]">{children}</dd>
      {meta && <dd className="num text-sm text-faint">{meta}</dd>}
    </div>
  );
}

/* places have no coordinates on file, so the route is a traverse, not a map */
function Route({ places }: { places: string[] }) {
  return (
    <div data-qa="route">
      <h3 className="font-display text-2xl font-bold leading-none">Route map</h3>
      <ol className="mt-5 flex flex-wrap gap-y-4">
        {places.map((p, i) => (
          <li key={p} className="flex items-center">
            {i > 0 && <span aria-hidden className="mx-2 h-px w-6 border-t border-dashed border-ink sm:w-10" />}
            <span className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0 text-accent">
                <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="7" cy="7" r="2" fill="currentColor" />
              </svg>
              <span className="font-medium">{p}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="num mt-4 text-xs text-faint">Not to scale. Stops are in filing order, not travel order.</p>
    </div>
  );
}

function Bom({ rows }: { rows: { group: string; label: string; value: string }[] }) {
  return (
    <div data-qa="bom">
      <h3 className="font-display text-2xl font-bold leading-none">Parts list</h3>
      <table className="mt-4 w-full border-collapse text-left">
        <thead>
          <tr className="border-y border-line">
            <th scope="col" className="field w-12 py-2.5 pr-3 font-normal">Item</th>
            <th scope="col" className="field py-2.5 pr-4 font-normal">Part</th>
            <th scope="col" className="field py-2.5 font-normal">Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={`${r.group}-${r.label}-${i}`} className="border-b border-line-soft align-baseline">
              <td className="num py-3 pr-3 text-sm text-faint">{String(i + 1).padStart(2, "0")}</td>
              <td className="py-3 pr-4 font-medium">
                {r.label}
                <span className="block text-sm font-normal text-muted">{r.group}</span>
              </td>
              <td className="py-3 text-muted">{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="num mt-3 text-xs text-faint">Substitutions require written approval.</p>
    </div>
  );
}

export async function OffClock() {
  const [activity, notch, track] = await Promise.all([lastActivity(), notchVersion(), nowPlaying()]);
  const parts = [...offClock.rig, ...offClock.hobbies.map((h) => ({ group: "Hobby", label: h, value: "" }))];
  const extras = parts.length > 0 || offClock.places.length > 0;

  return (
    <section id="off-the-clock" aria-labelledby="off-h" className="border-t border-line">
      <div className="wrap py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="off-h" className="font-display text-6xl font-bold leading-none tracking-[-0.02em] md:text-8xl">
            Off the clock
          </h2>
          <p className="max-w-sm text-muted">One sheet pinned to the edge of the table. Machines fill in the live rows, hourly.</p>
        </div>

        <article className="sheet paper relative mt-14 max-w-[1040px]">
          <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
            <ellipse cx="16.5" cy="19" rx="9" ry="6" fill="rgb(4 18 48 / 0.28)" />
            <circle cx="15" cy="14" r="9" fill="var(--redline)" />
            <circle cx="12" cy="11" r="2.6" fill="rgb(255 255 255 / 0.5)" />
          </svg>

          <div className="p-4 pt-8 md:p-8 md:pt-10">
            <h3 className="font-display text-2xl font-bold leading-none">Revision log</h3>
            <dl className="mt-4 border-t border-line">
              <Row label="Building at" meta={`rev ${currentRev}`}>
                {profile.current}
              </Row>
              <Row label="Local time" meta="live">
                <LocalTime fallback={profile.timezone} />
              </Row>
              {activity && (
                <Row label="Last public commit" meta={day(activity.date)}>
                  {activity.verb}{" "}
                  <a href={activity.href} target="_blank" rel="noreferrer" className="link num inline-flex min-h-11 items-center text-[0.95rem] sm:min-h-0">
                    {activity.repo}
                  </a>
                </Row>
              )}
              {notch && (
                <Row label="notch" meta={day(notch.date)}>
                  <a href="https://pub.dev/packages/notch" target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center gap-1.5 sm:min-h-0">
                    <span className="num text-[0.95rem]">v{notch.version}</span> on pub.dev <ArrowUpRight width={14} height={14} aria-hidden />
                  </a>
                </Row>
              )}
              {track && (
                <Row label={track.live ? "Playing now" : "Last played"} meta="last.fm">
                  {track.track}, {track.artist}
                </Row>
              )}
              {offClock.onRepeat.length > 0 && (
                <Row label="On repeat">
                  <ul>
                    {offClock.onRepeat.map((t) => (
                      <li key={`${t.track}-${t.artist}`}>
                        {t.track}, <span className="font-normal text-muted">{t.artist}</span>
                      </li>
                    ))}
                  </ul>
                </Row>
              )}
              {offClock.reading && <Row label="Reading">{offClock.reading}</Row>}
            </dl>
            <p className="num mt-3 text-xs text-faint">No revisions were reverted in the making of this log.</p>

            {extras && (
              <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-2">
                {parts.length > 0 && <Bom rows={parts} />}
                {offClock.places.length > 0 && <Route places={offClock.places} />}
              </div>
            )}
          </div>

          {/* general notes: the furniture every drawing has, taken literally */}
          <div className="grid border-t border-line sm:grid-cols-3">
            <div className="border-b border-line px-4 py-4 sm:border-b-0 sm:border-r md:px-8">
              <p className="field">Scale</p>
              <svg data-qa="scale-bar" width="129" height="22" viewBox="0 0 129 22" aria-hidden className="mt-3 block text-ink">
                <path d="M.5 4v8M64.5 4v8M128.5 4v8M.5 8h128" fill="none" stroke="currentColor" />
                <rect x=".5" y="6" width="64" height="4" fill="currentColor" />
                <g fontFamily="var(--font-mono)" fontSize="12" fill="currentColor">
                  <text x="0" y="22">0</text>
                  <text x="64.5" y="22" textAnchor="middle">64</text>
                  <text x="129" y="22" textAnchor="end">128</text>
                </g>
              </svg>
              <p className="mt-2 text-sm text-muted">In px, at 1:1. One grid square is 64.</p>
            </div>
            <div className="flex items-center gap-4 border-b border-line px-4 py-4 sm:border-b-0 sm:border-r md:px-8">
              <svg width="34" height="48" viewBox="0 0 34 48" aria-hidden className="shrink-0 text-ink">
                <path d="M17 2 29 40 17 33 5 40Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M17 2v31L5 40Z" fill="currentColor" />
              </svg>
              <div>
                <p className="field">North</p>
                <p className="mt-1.5 text-sm text-muted">North is up. So is the CV link.</p>
              </div>
            </div>
            <ScaleStamp />
          </div>
        </article>
      </div>
    </section>
  );
}
