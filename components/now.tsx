import { offClock, profile } from "@/lib/content";
import { githubActivity, lastPlayed, notchVersion } from "@/lib/live";
import { Clock } from "./clock";
import { SectionHead } from "./section";

function Cell({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`now-cell ${wide ? "now-wide" : ""}`}>
      <h3 className="meta text-accent">{label}</h3>
      <div className="mt-2">{children}</div>
    </div>
  );
}

/* The live panel. Every fetch fails soft: a cell with nothing to say is not rendered. */
export async function Now() {
  const [activity, notch, played] = await Promise.all([githubActivity(3), notchVersion(), lastPlayed()]);
  const { onRepeat, reading, places, rig, hobbies } = offClock;
  return (
    <section id="now" className="wrap sect !pb-0">
      <SectionHead title="Right now" aside="Live where it can be. The feeds refresh hourly; the clock is yours to trust." />
      <div className="now-grid">
        <Cell label="Building at">
          <p className="cell-value">{profile.current}</p>
          <p className="meta text-muted">{profile.location}</p>
        </Cell>
        <Cell label="Local time">
          <Clock zone={profile.timezone} />
        </Cell>
        {activity.length > 0 && (
          <Cell label="Latest public GitHub activity" wide>
            <ul className="space-y-2">
              {activity.map((a, i) => (
                <li key={a.href} className={i === 0 ? "cell-value" : ""}>
                  {a.verb}{" "}
                  <a href={a.href} target="_blank" rel="noreferrer" className="link">
                    {a.repo}
                  </a>
                  <span className="meta block font-normal text-muted">{a.when}</span>
                </li>
              ))}
            </ul>
          </Cell>
        )}
        {notch && (
          <Cell label="notch on pub.dev">
            <p className="cell-value tabular-nums">
              <a href="https://pub.dev/packages/notch" target="_blank" rel="noreferrer" className="link">
                v{notch}
              </a>
            </p>
            <p className="meta text-muted">Latest published version</p>
          </Cell>
        )}
        {played && (
          <Cell label={played.live ? "Playing now" : "Last played"}>
            <p className="cell-value">{played.track}</p>
            <p className="meta text-muted">{played.artist}</p>
          </Cell>
        )}
        {onRepeat.length > 0 && (
          <Cell label="On repeat">
            <ul className="space-y-1">
              {onRepeat.map((t) => (
                <li key={t.track + t.artist}>
                  <span className="block font-semibold">{t.track}</span>
                  <span className="meta block text-muted">{t.artist}</span>
                </li>
              ))}
            </ul>
          </Cell>
        )}
        {reading && (
          <Cell label="Reading">
            <p className="cell-value">{reading}</p>
          </Cell>
        )}
        {places.length > 0 && (
          <Cell label="Places">
            <p>{places.join(", ")}</p>
          </Cell>
        )}
        {hobbies.length > 0 && (
          <Cell label="Off the clock">
            <p>{hobbies.join(", ")}</p>
          </Cell>
        )}
        {rig.length > 0 && (
          <Cell label="The rig" wide>
            <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {rig.map((r) => (
                <div key={r.group + r.label} className="flex justify-between gap-4">
                  <dt className="text-muted">{r.label}</dt>
                  <dd className="text-right font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>
          </Cell>
        )}
      </div>
    </section>
  );
}
