import Image from "next/image";
import { receipts, work } from "@/lib/content";
import { CountUp } from "./count-up";
import { Halftone } from "./halftone";
import { Out, Stack, Strip, commas } from "./bits";

const klydo = work.find((w) => w.id === "klydo")!;
const now = work[0];

const RECEIPT_GO: Record<string, string> = {
  "#openarc": "See OpenArc ↓",
  "#awards": "See the awards ↓",
};

export function Receipts() {
  const [lead, ...rest] = receipts;
  const [, n, suffix] = lead.value.match(/^(\d+)(.*)$/)!;
  return (
    <section className="poster red" id="receipts" aria-labelledby="h-receipts">
      <div className="inner">
        <Strip left={<h2 id="h-receipts">Receipts</h2>} right="Four numbers. Each one links to its proof." />
        <p className="d d-c n100" data-k>
          <CountUp value={Number(n)} />
          {suffix}
        </p>
        <div className="grid r100-cap">
          <p className="lede">{lead.label}.*</p>
          <a className="lnk r100-link" href={lead.href}>
            Read the Klydo case study <Out />
          </a>
          <p className="note">* The plus sign is doing honest work.</p>
        </div>

        <div className="grid rcs">
          {rest.map((r) => (
            <a key={r.value} className="rc" href={r.href}>
              <span className="d d-c rc-n">{r.value}</span>
              <span className="rc-l">{r.label}</span>
              <span className="rc-go">
                {r.href && RECEIPT_GO[r.href] ? (
                  RECEIPT_GO[r.href]
                ) : (
                  <>
                    Case study <Out />
                  </>
                )}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorkIndex() {
  return (
    <section className="poster" id="work" aria-labelledby="h-work">
      <div className="inner">
        <Strip left={<p className="strip-h">The tour so far: four venues, newest first</p>} right="2023 – now" />
        <h2 className="d d-x work-title" id="h-work">
          Work
        </h2>
        <ol>
          {work.map((w) => {
            const current = w.end === null;
            return (
              <li key={w.id} className="grid row">
                <p className="meta nums row-when">{w.period.replace("Now", "now")}</p>
                <h3 className="row-co">
                  {w.company}
                  {current ? <span className="tag">On now</span> : null}
                  {w.id === "klydo" ? (
                    <span className="d d-c sold" data-k>
                      Sold out*
                    </span>
                  ) : null}
                </h3>
                <p className="meta row-role">
                  {current ? null : (
                    <>
                      {w.role}
                      <br />
                    </>
                  )}
                  <span className="mut">{commas(w.mode)}</span>
                </p>
                <div className="row-sum">
                  {/* Confido: title and scope are still TODO in content.ts, so say nothing more */}
                  <p>{current ? "Current role." : w.summary}</p>
                  {w.id !== "klydo" && w.points.length ? (
                    <ul>
                      {w.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  ) : null}
                  {w.id === "klydo" ? (
                    <a className="lnk" href="#klydo">
                      The Klydo poster ↓
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="note sold-note">
          * {receipts[0].value} {receipts[0].label}. The venue has since closed; the next poster has the details.
        </p>
      </div>
    </section>
  );
}

export function Klydo() {
  const [sdui, fullstack] = klydo.points;
  return (
    <section className="poster ink" id="klydo" aria-labelledby="h-klydo">
      <div className="inner">
        {/* pasted over the top edge of this poster, the way a newer gig covers an older one */}
        <a className="bill" href="#tonight">
          <i className="tape" />
          <span className="label">Now showing</span>
          <strong>{now.company}</strong>
          <span className="meta nums">{now.period.toLowerCase()}. Posted over this one.</span>
        </a>
        <Strip
          left={<p className="strip-h">Work, continued</p>}
          right={`${klydo.role}, ${klydo.period}`}
        />
        <div className="grid klydo-grid">
          <div className="klydo-copy">
            <div className="fit" style={{ alignSelf: "stretch" }}>
              <h3 className="d d-x klydo-title" id="h-klydo">
                {klydo.company}
              </h3>
            </div>
            <p className="lede">{klydo.summary}</p>
            <ul className="points body">
              <li>{sdui}</li>
              <li>{fullstack}</li>
            </ul>
            <Stack items={klydo.stack} />
            {klydo.link ? (
              <a className="btn" href={klydo.link.href}>
                {klydo.link.label} <Out />
              </a>
            ) : null}
          </div>

          <div className="phones-wrap fit">
            <div className="phones">
              {klydo.shots?.map((s) => (
                <Halftone key={s.src} label={s.alt}>
                  <Image src={s.src} alt="" width={s.w} height={s.h} sizes="(min-width: 900px) 16vw, 30vw" />
                </Halftone>
              ))}
            </div>
            <p className="d d-c stamp" data-k>
              Closed July 2026<sup>**</sup>
            </p>
            <p className="note phones-note">** The app, not the engineer. {klydo.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const ROWS = [0, 1, 2].map((r) =>
  Array.from({ length: r === 2 ? 16 : 17 }, (_, i) => r * 17 + i + 1),
);

export function Releases() {
  const train = klydo.points[2];
  const fifty = receipts[1];
  return (
    <section className="poster" id="releases" aria-labelledby="h-releases">
      <div className="inner">
        <Strip left={<p className="strip-h">Work, continued</p>} right="The release train at Klydo" />
        <h3 className="grid rel-head" id="h-releases">
          <span className="fit">
            <span className="d d-x n50">{fifty.value}</span>
          </span>
          <span className="fit">
            <span className="d d-c rel-word">releases</span>
          </span>
        </h3>

        <div className="ticker d d-c" data-k data-scroll-x aria-hidden="true">
          {ROWS.map((row, r) => (
            <div key={r} className="tick-row">
              {row.map((v) => (
                <span key={v} className={v === 50 ? "last" : undefined}>
                  v{String(v).padStart(2, "0")}
                  {v === 50 ? "+" : ""}
                </span>
              ))}
            </div>
          ))}
        </div>

        <div className="grid rel-cap">
          <p className="lede">{train}</p>
          <div className="rel-side">
            <p className="note">
              * Yes, all 50. The version labels above are typography, not the real tags.
            </p>
            <a className="lnk" href={fifty.href}>
              Read the case study <Out />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
