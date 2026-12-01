import { profile, work, offClock } from "@/lib/content";
import type { Activity, Track } from "@/lib/live";
import { IstClock } from "./extras";
import { Sprite, PLAYER, PLAYER_PAL } from "./sprite";

/* Now / Save file: the personal + live panel. Level and XP are derived
   from the first job's start month in content.ts. Live cells and the
   off-the-clock slots render only when they have a real value. */

const first = work.reduce((a, b) => (a.start < b.start ? a : b));

function level(now: Date) {
  const [y, m] = first.start.split("-").map(Number);
  const months = Math.max(0, (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m));
  return { lv: Math.floor(months / 12), into: months % 12 };
}

const since = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${first.start}-01T00:00:00Z`));

export function SaveFile({ activity, notch, track }: { activity: Activity | null; notch: string | null; track: Track | null }) {
  const { lv, into } = level(new Date());
  const rigGroups = [...new Set(offClock.rig.map((r) => r.group))];
  return (
    <section id="now" className="section" aria-labelledby="now-h">
      <div className="sec-head">
        <h2 id="now-h">
          Now <span className="sec-alt">Save file</span>
        </h2>
        <p>Auto-saved. The live slots refresh from GitHub and pub.dev every hour, which makes them hard to embellish.</p>
      </div>

      <div className="save px-box">
        <div className="save-id">
          <span className="save-avatar">
            <Sprite map={PLAYER} palette={PLAYER_PAL} px={6} />
          </span>
          <div>
            <p className="save-file">File 1</p>
            <p className="save-name">{profile.first}</p>
            <p className="save-lv">
              LV <b className="tnum">{lv}</b>
            </p>
          </div>
          <div className="save-xp">
            <span className="bar" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} data-on={i < into || undefined} />
              ))}
            </span>
            <p className="tnum">
              One level per year of building, counted from the first job in {since}. {into} of 12 months into the next one.
            </p>
          </div>
        </div>

        <dl className="save-cells">
          <div>
            <dt>Building at</dt>
            <dd>
              <b>{profile.current}</b>
              <small className="tnum">2026 – now</small>
            </dd>
          </div>
          <div>
            <dt>Local time</dt>
            <dd>
              <b>
                <IstClock />
              </b>
              <small>Bengaluru, IST</small>
            </dd>
          </div>
          {activity && (
            <div>
              <dt>Latest on GitHub</dt>
              <dd>
                <b>
                  {activity.what} <a href={activity.href}>{activity.repo}</a>
                </b>
                <small>
                  <time dateTime={activity.iso}>{activity.date}</time>, via GitHub
                </small>
              </dd>
            </div>
          )}
          {notch && (
            <div>
              <dt>Latest release</dt>
              <dd>
                <b>
                  <a href="https://pub.dev/packages/notch">notch</a> <span className="tnum">v{notch}</span>
                </b>
                <small>via pub.dev</small>
              </dd>
            </div>
          )}
          {track && (
            <div>
              <dt>{track.live ? "Now playing" : "Last played"}</dt>
              <dd>
                <b>{track.track}</b>
                <small>{track.artist}, via Last.fm</small>
              </dd>
            </div>
          )}
          {offClock.onRepeat.length > 0 && (
            <div>
              <dt>On repeat</dt>
              <dd>
                <ul>
                  {offClock.onRepeat.map((t) => (
                    <li key={t.track + t.artist}>
                      <b>{t.track}</b>
                      <small>{t.artist}</small>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {offClock.reading && (
            <div>
              <dt>Reading</dt>
              <dd>
                <b>{offClock.reading}</b>
              </dd>
            </div>
          )}
          {offClock.places.length > 0 && (
            <div>
              <dt>Worlds visited</dt>
              <dd>{offClock.places.join(", ")}</dd>
            </div>
          )}
          {offClock.hobbies.length > 0 && (
            <div>
              <dt>Off the clock</dt>
              <dd>{offClock.hobbies.join(", ")}</dd>
            </div>
          )}
          {rigGroups.map((g) => (
            <div key={g}>
              <dt>Equipment: {g}</dt>
              <dd>
                <ul>
                  {offClock.rig
                    .filter((r) => r.group === g)
                    .map((r) => (
                      <li key={r.label}>
                        <b>{r.value}</b>
                        <small>{r.label}</small>
                      </li>
                    ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
