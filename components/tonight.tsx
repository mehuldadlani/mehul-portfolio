import type { ReactNode } from "react";
import { offClock, profile, projects, work } from "@/lib/content";
import { githubActivity, lastPlayed, notchVersion } from "@/lib/live";
import { Clock } from "./clock";
import { Out, Strip } from "./bits";

function Act({ slot, children, side }: { slot: string; children: ReactNode; side?: ReactNode }) {
  return (
    <li className="grid row act">
      <p className="label act-slot">{slot}</p>
      <div className="act-main">{children}</div>
      {side ? <div className="act-side">{side}</div> : null}
    </li>
  );
}

/* The personal poster: what is on right now. Live lines are fetched on the
   server and cached; personal slots come from content.ts and only render
   when they are filled. */
export async function Tonight() {
  const [activity, version, scrobble] = await Promise.all([githubActivity(), notchVersion(), lastPlayed()]);
  const now = work[0];
  const notch = projects.find((p) => p.id === "notch")!;
  const pub = notch.links.find((l) => l.label === "pub.dev")!;
  const tracks = [
    ...(scrobble ? [{ ...scrobble, tag: scrobble.live ? "playing now" : "last played" }] : []),
    ...offClock.onRepeat.map((t) => ({ ...t, tag: "" })),
  ];

  return (
    <section className="poster" id="tonight" aria-labelledby="h-tonight">
      <div className="inner">
        <Strip left={<p className="strip-h">One night only*</p>} right="Live, give or take an hour of caching" />
        <div className="grid tn-head">
          <div className="fit tn-word">
            <h2 className="d d-c tn-title" id="h-tonight">
              Tonight
            </h2>
          </div>
          <div className="fit tn-doors">
            <p className="d d-c tn-clock nums">
              <Clock fallback="IST" />
            </p>
            <p className="stat-l">Doors. Local time in Bengaluru.</p>
          </div>
        </div>

        <ul className="lineup">
          <Act slot="Headlining" side={<p className="meta mut nums">{now.period.toLowerCase()}, {now.mode}</p>}>
            <p className="row-co">{profile.current}</p>
          </Act>

          <Act
            slot="Support"
            side={
              <p className="note">
                {activity.length
                  ? "Latest public activity on GitHub. Private repos stay backstage."
                  : "The setlist did not load. The profile still works."}
              </p>
            }
          >
            {activity.length ? (
              <ul className="acts">
                {activity.map((a) => (
                  <li key={a.href}>
                    <span className="mut">{a.verb}</span>{" "}
                    <a className="lnk" href={a.href}>
                      {a.repo} <Out />
                    </a>{" "}
                    <span className="meta mut nums">{a.when}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <a className="lnk" href={profile.github}>
                github.com/{profile.githubHandle} <Out />
              </a>
            )}
          </Act>

          <Act slot="Merch table" side={<p className="note">{notch.kind}, {notch.stats[1].value} {notch.stats[1].label}.</p>}>
            <a className="lnk" href={pub.href}>
              notch {version ?? notch.stats[0].value} on pub.dev <Out />
            </a>
          </Act>

          {tracks.length ? (
            <Act slot="On rotation">
              <ul className="acts">
                {tracks.map((t) => (
                  <li key={`${t.track}-${t.artist}`}>
                    <strong>{t.track}</strong>
                    {t.tag ? <span className="tag tn-tag">{t.tag}</span> : null}
                    <span className="mut by">by {t.artist}</span>
                  </li>
                ))}
              </ul>
            </Act>
          ) : null}

          {offClock.reading ? (
            <Act slot="Reading">
              <p>{offClock.reading}</p>
            </Act>
          ) : null}

          {offClock.places.length ? (
            <Act slot="Previous stops">
              <p>{offClock.places.join(", ")}</p>
            </Act>
          ) : null}

          {offClock.rig.length ? (
            <Act slot="Backline">
              <dl className="rig">
                {offClock.rig.map((r) => (
                  <div key={`${r.group}-${r.label}`}>
                    <dt className="mut">
                      {r.group}, {r.label}
                    </dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
            </Act>
          ) : null}

          {offClock.hobbies.length ? (
            <Act slot="Off stage">
              <p>{offClock.hobbies.join(", ")}</p>
            </Act>
          ) : null}
        </ul>
        <p className="note tn-note">
          * Every night, technically. The clock is your browser doing arithmetic. Line-up subject to change without
          a release note.
        </p>
      </div>
    </section>
  );
}
