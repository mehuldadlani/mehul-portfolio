import Image from "next/image";
import { work } from "@/lib/content";
import { SectionHead } from "./section-head";
import { Arrow } from "./icons";

const klydo = work.find((w) => w.id === "klydo")!;

/* bold lead-ins for the three Klydo points, same facts as content.ts */
const leads = ["Server-driven UI.", "Full-stack features.", "The release train."];

export function Work() {
  return (
    <section id="work" className="section wrap" aria-labelledby="work-title">
      <SectionHead
        id="work-title"
        title="Work"
        dek={
          <>
            Four teams since 2023. The longest story is{" "}
            <a href="#klydo" className="peek">
              <em>Klydo</em>
              <span className="peek-img" aria-hidden="true">
                <Image src={klydo.shots![0].src} alt="" width={834} height={1804} sizes="112px" />
              </span>
            </a>
            , where I owned the app from server to store.
          </>
        }
      />

      <article id="klydo" className="feature klydo" aria-labelledby="klydo-title">
        <div className="klydo-text">
          <p className="meta">
            {klydo.company}, {klydo.period}
          </p>
          <h3 id="klydo-title" className="feature-title">
            A fashion app at 100K+ installs that changed its screens <em>without</em> a store
            release.
          </h3>
          <p className="feature-dek">{klydo.summary}</p>

          <dl className="figures">
            <div>
              <dt>Installs</dt>
              <dd>100K+</dd>
            </div>
            <div>
              <dt>Production releases</dt>
              <dd>50+</dd>
            </div>
            <div>
              <dt>Ship time for layout changes</dt>
              <dd>
                weeks <span aria-hidden="true">→</span>
                <span className="sr-only">to</span> hours
              </dd>
            </div>
          </dl>
        </div>

        <div className="spread" role="group" aria-label="Klydo app screens">
          {klydo.shots?.map((s, i) => (
            <figure key={s.src} className={`phone phone-${i + 1}`}>
              <Image
                src={s.src}
                alt={s.alt}
                width={s.w}
                height={s.h}
                sizes="(min-width: 1024px) 220px, 30vw"
              />
              <figcaption className="meta">{s.alt.replace(/^Klydo /, "")}</figcaption>
            </figure>
          ))}
        </div>

        <div className="klydo-detail">
          <div className="prose klydo-points">
            {klydo.points.map((p, i) => (
              <p key={i}>
                <strong>{leads[i]}</strong> {p}
              </p>
            ))}
          </div>

          <p className="meta stack">{klydo.stack.join(", ")}</p>

          {klydo.link ? (
            <a className="btn" href={klydo.link.href} target="_blank" rel="noopener">
              {klydo.link.label} <Arrow />
            </a>
          ) : null}
          {klydo.note ? <p className="footnote">{klydo.note}</p> : null}
        </div>
      </article>

      <div className="ledger-wrap">
        <h3 className="ledger-title">Experience</h3>
        <ol className="ledger">
          {work.map((w) => (
            <li key={w.id} className="ledger-row">
              <p className="ledger-period meta">{w.period.replace("Now", "now")}</p>
              <div className="ledger-who">
                <p className="ledger-company">
                  {w.id === "klydo" ? (
                    <a href="#klydo" className="link">
                      {w.company}
                    </a>
                  ) : (
                    w.company
                  )}
                </p>
                <p className="ledger-role">{w.id === "confido" ? "Current role" : w.role}</p>
              </div>
              <div className="ledger-body">
                {w.id === "confido" ? (
                  <p>Joined in 2026.</p>
                ) : (
                  <>
                    <p>{w.summary}</p>
                    {w.id !== "klydo" && w.points.length ? (
                      <ul>
                        {w.points.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                )}
              </div>
              <p className="ledger-stack meta">{w.stack.join(", ")}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
