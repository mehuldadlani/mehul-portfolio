import Image from "next/image";
import type { ReactNode } from "react";
import { awards, currentYear, education, profile, projects, work } from "@/lib/content";
import { Pinout } from "@/components/pinout";
import { PrintButton } from "@/components/print-button";
import { BlockDiagram, Fig, Notes, Section, Sub, TableWrap } from "@/components/sheet";
import { Timing } from "@/components/timing";

const KLYDO = "https://klydo.mehuldadlani.dev";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const Chip = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <path d="M4 9h4M4 16h4M4 23h4M24 9h4M24 16h4M24 23h4" stroke="var(--ink)" strokeWidth="2.5" />
    <rect x="8" y="4" width="16" height="24" rx="2" fill="var(--ink)" />
    <circle cx="12.5" cy="8.5" r="1.6" fill="var(--signal)" />
  </svg>
);

/* ------- 5.1 / 5.2: the jokes. Clearly jokes. ------- */
const absMax: [string, string, string][] = [
  ["Meetings per day", "4", "meetings"],
  ["Unreviewed PRs merged", "0", "PRs"],
  ["“Quick calls” with no agenda", "1", "per day"],
  ["Standup duration", "15", "min"],
  ["Friday deploys²", "No limit", ""],
  ["Open browser tabs³", "No limit", ""],
];

const recOp: [string, string, string, string, string, string][] = [
  ["V", "CC", "Coffee supply", "1", "2", "4"],
  ["t", "ZONE", "Operating time zone", "", "IST, UTC+5:30", ""],
  ["T", "A", "Ambient", "", "Bangalore", ""],
  ["I", "SPEC", "Input spec length", "One sentence", "One ticket", "One PRD"],
];

/* ------- 5.3: every number here is from lib/content.ts ------- */
type Row = { sym?: [string, string]; param?: string; span?: number; cond: ReactNode; min?: string; typ?: string; max?: string; unit: string };
const elec: Row[] = [
  { sym: ["N", "INST"], param: "App installs", cond: <a href={KLYDO} {...ext}>Klydo, in production</a>, min: "100K", unit: "installs" },
  { sym: ["N", "REL"], param: "Production releases", cond: "Klydo: Shorebird code-push, GitHub Actions", min: "50", unit: "releases" },
  { sym: ["t", "SHIP"], param: "Layout or campaign change, time to ship", span: 2, cond: "Without server-driven UI", typ: "weeks", unit: "" },
  { cond: "With server-driven UI (STAC), no store release", typ: "hours", unit: "" },
  { sym: ["N", "FEAT"], param: "Full-stack features shipped", cond: "Klydo: backend, admin console, Flutter", min: "5", unit: "features" },
  { sym: ["t", "LOAD"], param: "Key screen load time", cond: "Avex: GraphQL in core Flutter libraries", max: "2", unit: "s" },
  { sym: ["N", "ASSET"], param: "Asset types managed under DID", cond: "Avex", min: "5", unit: "types" },
  { sym: ["N", "SOUL"], param: "Features built", cond: "GoGlobally: Soul, AI mood-analysis app", min: "10", unit: "features" },
  { sym: ["N", "TEST"], param: "Automated tests", span: 2, cond: <a href="#openarc">OpenArc</a>, min: "2,600", unit: "tests" },
  { cond: <a href="#applyos">ApplyOS backend</a>, typ: "51", unit: "tests" },
  { sym: ["N", "ARC"], param: "Arc behaviours rebuilt", cond: <a href="#openarc">OpenArc</a>, typ: "319", unit: "behaviours" },
  { sym: ["N", "DEP"], param: "Dependencies beyond the Flutter SDK", cond: <a href="#notch">notch</a>, typ: "0", max: "0", unit: "deps" },
  { sym: ["N", "POD"], param: "Hackathon and CTF podiums", cond: <a href="#awards">See 5.4</a>, typ: "5", unit: "podiums" },
];

const statusTag: Record<string, { label: string; on?: boolean }> = {
  live: { label: "Active", on: true },
  released: { label: "Released", on: true },
  "in progress": { label: "Preview" },
};

const REVS = ["D", "C", "B", "A"];

export default function Page() {
  const now = new Date();
  const nowIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const signals = [...work].reverse().map((w) => ({
    id: w.id,
    name: w.company.replace(" Health", ""),
    // Confido title is unconfirmed in content.ts; show the company and dates only
    role: w.id === "confido" ? "" : w.role,
    period: w.period,
    start: w.start,
    end: w.end,
  }));
  const [openarc, notch, applyos] = projects;

  return (
    <>
      <header className="runhead">
        <div className="sheet">
          <a href="#main" className="partno" aria-label="MD-2026, back to top">
            <Chip />
            MD-2026
          </a>
          <nav className="runnav" aria-label="Sections">
            <a href="#specs">Specs</a>
            <a href="#timing">Timeline</a>
            <a href="#work">Work</a>
            <a href="#projects">Projects</a>
            <a href="#awards">Awards</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="runacts">
            <PrintButton />
            <a className="btn btn-solid" href={profile.cv} {...ext}>
              Résumé ↗
            </a>
          </div>
        </div>
      </header>

      <main id="main" className="sheet">
        {/* ============ page 1 ============ */}
        <div className="docline">
          <span>MD-2026 · Product Engineer, Mobile &amp; Native · Datasheet Rev D</span>
          <span>
            {profile.location} · {profile.timezone}
          </span>
        </div>

        <div className="titlegrid">
          <div>
            <h1 className="title">{profile.name}</h1>
            <p className="subtitle">
              <b>MD-2026</b>
              {profile.role}, Mobile &amp; Native, With Integrated Release Train
            </p>
            <p className="lead">{profile.lead}</p>
          </div>
          <div>
            <div className="acts">
              <a className="btn btn-solid print-url" href={profile.cv} {...ext}>
                Résumé (CV) ↗
              </a>
              <a className="btn" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </div>
            <div className="acts-meta">
              <span className="status">
                <i aria-hidden="true" />
                Now at {profile.current}
              </span>
              <a href={profile.github} {...ext}>
                GitHub
              </a>
              <a href={profile.linkedin} {...ext}>
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="p1">
          <div className="p1-a">
            <h2 className="h3">
              <span className="n">1</span> Features
            </h2>
            <ul className="feat">
              <li>
                <a href={KLYDO} {...ext}>
                  <b>100K+</b> installs on the Klydo app
                </a>
              </li>
              <li>
                <a href={KLYDO} {...ext}>
                  <b>50+</b> production releases shipped, with OTA hotfixes that skip store review
                </a>
              </li>
              <li>
                Server-driven UI framework: layout changes go from <b>weeks to hours</b>
              </li>
              <li>
                <a href="#openarc">
                  <b>2,600+</b> tests in OpenArc, a native Mac browser
                </a>
              </li>
              <li>
                <a href="#awards">
                  <b>5</b> hackathon and CTF podiums
                </a>
              </li>
              <li>
                <a href="#notch">
                  <b>0</b>-dependency Flutter plugin on pub.dev
                </a>
              </li>
              <li>Single-supply operation (coffee)</li>
            </ul>

            <h2 className="h3">
              <span className="n">2</span> Applications
            </h2>
            <ul className="feat">
              <li>Mobile apps (Flutter)</li>
              <li>Mac software (Swift 6, SwiftUI, AppKit)</li>
              <li>Release trains (CI, code-push, OTA hotfixes)</li>
              <li>Backends that feed all of the above</li>
            </ul>
          </div>

          <div className="p1-b">
            <h2 className="h3">
              <span className="n">3</span> Description
            </h2>
            <p className="desc">
              The MD-2026 is a product engineer in Bangalore, now at Confido Health. Before that it took a
              Flutter commerce app to 100K+ installs and 50+ production releases, built a server-driven UI
              that cut ship time from weeks to hours, and builds native Mac software in Swift on the side.
            </p>
            <p className="desc">
              The device integrates a Cyber Security degree, Web3 in production and a few hackathon wins.
              No external components are required.
            </p>
            <table className="dt" style={{ marginTop: 16 }}>
              <caption className="sr-only">Device information</caption>
              <thead>
                <tr>
                  <th>Part number</th>
                  <th>Package</th>
                  <th>Installed at</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono">MD-2026</td>
                  <td>
                    Human, 1 unit<sup>(1)</sup>
                  </td>
                  <td>{profile.current}</td>
                </tr>
              </tbody>
            </table>
            <Notes items={["No second source. See section 10 for ordering."]} />
          </div>

          <div className="p1-pin" id="pins">
            <h2 className="h3">
              <span className="n">4</span> Pin configuration
              <small>pins 2 to 5 are live links</small>
            </h2>
            <Fig
              n={1}
              well={false}
              caption={
                <>
                  MD-2026, 16-pin package, top view. Pin 16 is not connected. Do not tie it to recurring
                  meetings.
                </>
              }
            >
              <Pinout />
            </Fig>
          </div>
        </div>

        {/* ============ 5 specifications ============ */}
        <Section id="specs" n={5} title="Specifications" alias="The numbers">
          <div className="duo">
          <Sub
            n="5.1"
            title="Absolute maximum ratings"
            cond={
              <>
                over operating caffeine range (unless otherwise noted)<sup>(1)</sup>
              </>
            }
          >
            <TableWrap label="Absolute maximum ratings" hint={false}>
              <table className="dt">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th className="c">Max</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {absMax.map(([p, max, unit]) => (
                    <tr key={p}>
                      <td>
                        {p.replace(/[²³]/, "")}
                        {p.includes("²") && <sup>(2)</sup>}
                        {p.includes("³") && <sup>(3)</sup>}
                      </td>
                      <td className="c hot">{max}</td>
                      <td className="muted">{unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Notes
              items={[
                "Stresses beyond those listed, meetings in particular, may cause permanent damage to the roadmap. These are stress ratings only. Functional operation of a calendar at these conditions is not implied.",
                "Rated for Friday operation only where OTA hotfixes are available. They were, for 50+ releases.",
                <>
                  Overflow is handled by auto-archive. See <a href="#openarc">OpenArc</a>.
                </>,
              ]}
            />
          </Sub>

          <Sub n="5.2" title="Recommended operating conditions">
            <TableWrap label="Recommended operating conditions">
              <table className="dt min">
                <thead>
                  <tr>
                    <th colSpan={2}>Parameter</th>
                    <th className="c">Min</th>
                    <th className="c">Nom</th>
                    <th className="c">Max</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {recOp.map(([s, sub, p, min, nom, max], i) => (
                    <tr key={p}>
                      <td className="sym">
                        {s}
                        <sub>{sub}</sub>
                      </td>
                      <td className="nb">{p}</td>
                      <td className="c">{min}</td>
                      <td className="c">{nom}</td>
                      <td className="c">{max}</td>
                      <td className="muted">{i === 0 ? "cups/day" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </Sub>

          </div>

          <Sub
            n="5.3"
            title="Electrical characteristics"
            cond={
              <>
                The jokes stop here. Every figure in this table is real and comes from the résumé, the Klydo
                retrospective or a project README<sup>(1)</sup>
              </>
            }
          >
            <TableWrap label="Electrical characteristics" wide>
              <table className="dt min" style={{ minWidth: 860 }}>
                <thead>
                  <tr>
                    <th colSpan={2}>Parameter</th>
                    <th>Test conditions</th>
                    <th className="c">Min</th>
                    <th className="c">Typ</th>
                    <th className="c">Max</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {elec.map((r, i) => (
                    <tr key={i}>
                      {r.sym && (
                        <>
                          <td className="sym" rowSpan={r.span}>
                            {r.sym[0]}
                            <sub>{r.sym[1]}</sub>
                          </td>
                          <td rowSpan={r.span}>{r.param}</td>
                        </>
                      )}
                      <td className="muted" style={r.sym ? undefined : { borderLeft: "1px solid var(--rule)" }}>
                        {r.cond}
                      </td>
                      <td className="c hot">{r.min}</td>
                      <td className="c hot">{r.typ}</td>
                      <td className="c hot">{r.max}</td>
                      <td className="muted">{r.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Notes
              items={[
                "A value in the Min column is a published figure ending in “+”. The device has not been observed below it.",
              ]}
            />
          </Sub>

          <Sub
            id="awards"
            n="5.4"
            title="Qualification results (awards)"
            cond="Tested under hackathon conditions: limited sleep, shared Wi-Fi, a demo that has to work once"
          >
            <TableWrap label="Awards" hint={false}>
              <table className="dt">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th className="c">Result</th>
                    <th className="c">Prize</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {awards.map((a) => (
                    <tr key={a.event}>
                      <td>
                        <b style={{ fontWeight: 600 }}>{a.event}</b>
                      </td>
                      <td className="c hot">{a.place}</td>
                      <td className="c">{a.prize ?? "—"}</td>
                      <td className="muted">{a.note ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </Sub>
        </Section>

        {/* ============ 6 timing ============ */}
        <Section
          id="timing"
          n={6}
          title="Timing diagrams"
          alias="Career timeline"
          intro="Each line goes high when the job starts and low when it ends. CLK is one cycle per year."
        >
          <div style={{ marginTop: 18 }}>
            <Fig
              n={2}
              well={false}
              caption={
                <>
                  Employment timing, June 2023 to now. Klydo is high from Oct 2025 to Jul 2026; Confido
                  Health from 2026. Dashed lines are the future and are not yet characterised.
                </>
              }
            >
              <Timing signals={signals} now={nowIso} />
            </Fig>
          </div>
        </Section>

        {/* ============ 7 revision history ============ */}
        <Section
          id="work"
          n={7}
          title="Revision history"
          alias="Work experience"
          intro="Newest revision first. Earlier revisions are no longer in production but remain fully documented."
        >
          {work.map((w, i) => (
            <article key={w.id} id={w.id} className="rev">
              <div className="rev-band">
                <h3>
                  <span className="r">REV {REVS[i]}</span>
                  {w.company}
                </h3>
                <span className="when">{w.id === "confido" ? "2026 – now" : w.period}</span>
              </div>
              {w.id === "confido" ? (
                <div className="rev-body">
                  <p className="rev-sum">
                    Current revision, in production in Bangalore. Changelog to be published with the next
                    datasheet update.
                  </p>
                </div>
              ) : (
                <div className={`rev-body${w.shots ? " has-fig" : ""}`}>
                  <div>
                    <p className="rev-role">
                      {w.role}
                      <span>{w.mode}</span>
                    </p>
                    <p className="rev-sum">{w.summary}</p>
                    {w.points.length > 0 && (
                      <ul className="chg">
                        {w.points.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    )}
                    <p className="bom">
                      <b>Bill of materials:</b> {w.stack.join(", ")}
                    </p>
                    {w.note && (
                      <p className="bom" style={{ fontFamily: "var(--font-sans)", fontSize: 14.5 }}>
                        Note: {w.note}
                      </p>
                    )}
                    {w.link && (
                      <a className="rev-link print-url" href={w.link.href} {...ext}>
                        {w.link.label} ↗
                      </a>
                    )}
                  </div>
                  {w.shots && (
                    <Fig n={3} grid caption="Klydo production screens: feed, shop and search, all rendered from backend JSON.">
                      <div className="phones">
                        {w.shots.map((s) => (
                          <Image
                            key={s.src}
                            src={s.src}
                            alt={s.alt}
                            width={s.w}
                            height={s.h}
                            sizes="(min-width: 1024px) 150px, 30vw"
                          />
                        ))}
                      </div>
                    </Fig>
                  )}
                </div>
              )}
            </article>
          ))}
        </Section>

        {/* ============ 8 typical applications ============ */}
        <Section
          id="projects"
          n={8}
          title="Typical application circuits"
          alias="Projects"
          intro="Three reference designs. Each one ships with its signal chain."
        >
          {/* OpenArc */}
          <article id="openarc" className="app">
            <div>
              <h3 className="app-name">
                {openarc.name}
                <span className={`tag${statusTag[openarc.status].on ? " on" : ""}`}>{statusTag[openarc.status].label}</span>
              </h3>
              <p className="app-meta">
                8.1 · {openarc.kind} · {openarc.year}
              </p>
              <p>{openarc.pitch}</p>
              <p className="note-h">Design notes</p>
              <p>{openarc.constraint}</p>
              <ProjectSpecs p={openarc} />
            </div>
            <div className="figs">
              <Fig n={4} caption="OpenArc in typical operation. Top: Favorites, pinned tabs and Today tabs in the sidebar. Bottom: the Command Bar; split view.">
                <Image
                  className="shot"
                  src={openarc.shots[0].src}
                  alt={openarc.shots[0].alt}
                  width={openarc.shots[0].w}
                  height={openarc.shots[0].h}
                  sizes="(min-width: 1024px) 680px, 100vw"
                />
                <div className="shot-row">
                  {openarc.shots.slice(1).map((s) => (
                    <Image key={s.src} className="shot" src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 1024px) 340px, 50vw" />
                  ))}
                </div>
              </Fig>
              <Fig n={5} grid caption="OpenArc signal chain. Behaviour is tested without a window; the engine is swappable behind one protocol.">
                <BlockDiagram
                  label="OpenArc architecture"
                  stages={[
                    { t: "Native UI", s: "SwiftUI, AppKit" },
                    { t: "Behaviour library", s: "Plain Swift, no UI, no engine. 2,600+ tests", hot: true },
                    { t: "Engine protocol" },
                    [
                      { t: "WebKit", s: "Default" },
                      { t: "Chromium", s: "For Chrome extensions" },
                    ],
                  ]}
                />
              </Fig>
            </div>
          </article>

          {/* notch */}
          <article id="notch" className="app">
            <div>
              <h3 className="app-name">
                {notch.name}
                <span className={`tag${statusTag[notch.status].on ? " on" : ""}`}>{statusTag[notch.status].label}</span>
              </h3>
              <p className="app-meta">
                8.2 · {notch.kind} · {notch.year}
              </p>
              <p>{notch.pitch}</p>
              <p className="note-h">Design notes</p>
              <p>{notch.constraint}</p>
              <ProjectSpecs p={notch} />
            </div>
            <div className="figs">
              <Fig n={6} grid caption="notch signal chain. One input, two detection paths, one origin point. Stays reactive to rotation.">
                <BlockDiagram
                  label="notch architecture"
                  stages={[
                    { t: "Camera cutout", s: "Notch, hole-punch or Dynamic Island" },
                    [
                      { t: "Android 12+", s: "Exact platform path" },
                      { t: "Everywhere else", s: "Derived capsule, oval or rounded rect" },
                    ],
                    { t: "Origin", s: "For overlays and animations", hot: true },
                  ]}
                />
              </Fig>
            </div>
          </article>

          {/* ApplyOS */}
          <article id="applyos" className="app">
            <div>
              <h3 className="app-name">
                {applyos.name}
                <span className={`tag${statusTag[applyos.status].on ? " on" : ""}`}>{statusTag[applyos.status].label}</span>
              </h3>
              <p className="app-meta">
                8.3 · {applyos.kind} · {applyos.year} · in progress
              </p>
              <p>{applyos.pitch}</p>
              <p className="note-h">Design notes</p>
              <p>{applyos.constraint}</p>
              <ProjectSpecs p={applyos} />
            </div>
            <div className="figs">
              <Fig n={7} grid caption="ApplyOS signal chain. The AUTO_APPLY output is left unconnected on purpose: a human reviews every shortlist.">
                <BlockDiagram
                  label="ApplyOS architecture"
                  stages={[
                    { t: "Your AI agent", s: "Finds roles" },
                    { t: "Persona panel", s: "Adversarial hiring personas" },
                    { t: "Review queue", s: "You, each morning", hot: true },
                    { t: "AUTO_APPLY", s: "Not connected", nc: true },
                  ]}
                />
              </Fig>
            </div>
          </article>
        </Section>

        {/* ============ 9 package ============ */}
        <Section id="education" n={9} title="Package information" alias="Education">
          <div className="pkg">
            <div>
              <TableWrap label="Package information" hint={false}>
                <table className="dt">
                  <thead>
                    <tr>
                      <th>Fab</th>
                      <th>Process</th>
                      <th className="c">Date code</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <b style={{ fontWeight: 600 }}>{education.school}</b>
                        <sup>(2)</sup>
                      </td>
                      <td>
                        {education.degree}
                        <sup>(1)</sup>
                      </td>
                      <td className="c">{education.period}</td>
                    </tr>
                  </tbody>
                </table>
              </TableWrap>
              <Notes
                items={[
                  "Cyber Security specialisation. See also SEC, pin 14.",
                  "Package is RoHS compliant and contains no lead, halogen or blockchain maximalism, despite section 5.4.",
                ]}
              />
            </div>
            <Fig n={8} well={false} caption="Package outline, side view. Dimensions are in years.">
              <svg className="pkg-draw" viewBox="0 0 420 170" width={420} height={170} role="img" aria-label="Side view of a chip package with a dimension line reading 2021 to 2025">
                {/* dimension line */}
                <path d="M70 26 V46 M350 26 V46 M70 34 H350" stroke="var(--ink)" fill="none" />
                <path d="M70 34 l10 -4 v8 z M350 34 l-10 -4 v8 z" fill="var(--ink)" />
                <rect x="158" y="24" width="104" height="20" fill="var(--paper)" />
                <text x="210" y="38" textAnchor="middle">
                  2021 – 2025
                </text>
                {/* body */}
                <path d="M70 60 H350 L358 96 L350 122 H70 L62 96 Z" fill="var(--chip)" />
                <text x="210" y="97" textAnchor="middle" style={{ fill: "var(--paper)", fontSize: 14 }}>
                  B.TECH · CS (CYBER SECURITY)
                </text>
                {/* leads */}
                {[92, 132, 172, 212, 252, 292, 328].map((px) => (
                  <path key={px} d={`M${px} 122 v22 h-7 v8 h14 v-8`} stroke="var(--ink)" strokeWidth="1.5" fill="none" />
                ))}
                <line x1="40" y1="152.5" x2="380" y2="152.5" stroke="var(--ink)" strokeDasharray="6 4" />
              </svg>
            </Fig>
          </div>
        </Section>

        {/* ============ 10 ordering ============ */}
        <Section
          id="contact"
          n={10}
          title="Ordering information"
          alias="Contact"
          intro="Orders are placed by email. Minimum order quantity: one clear message."
        >
          <div className="order-cta">
            <a className="order-mail" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
          <TableWrap label="Ordering information">
            <table className="dt min">
              <thead>
                <tr>
                  <th>
                    Orderable part number<sup>(1)(2)</sup>
                  </th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Channel</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono nb">MD-2026-FT</td>
                  <td>Full-time engineering</td>
                  <td className="nb">Allocated to {profile.current}</td>
                  <td>
                    <a className="print-url" href={profile.linkedin} {...ext}>
                      LinkedIn ↗
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="mono nb">MD-2026-OSS</td>
                  <td>Open-source work, issues and PRs on notch</td>
                  <td className="hot">Active</td>
                  <td>
                    <a className="print-url" href={profile.github} {...ext}>
                      GitHub ↗
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="mono nb">MD-2026-TALK</td>
                  <td>Conversations about mobile, Mac software and release trains</td>
                  <td className="hot">Active</td>
                  <td>
                    <a href={`mailto:${profile.email}`}>Email</a>
                  </td>
                </tr>
                <tr>
                  <td className="mono nb">MD-2026-EVM</td>
                  <td>Evaluation module (the résumé)</td>
                  <td className="hot">In stock</td>
                  <td>
                    <a className="print-url" href={profile.cv} {...ext}>
                      cv.mehuldadlani.dev ↗
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </TableWrap>
          <Notes
            items={[
              `Ships from ${profile.location} (${profile.timezone}).`,
              "Not available on tape and reel. Units are supplied individually.",
            ]}
          />
          <div className="order-cta no-print" style={{ marginTop: 26 }}>
            <a className="btn btn-solid" href={profile.cv} {...ext}>
              Résumé (CV) ↗
            </a>
            <PrintButton />
          </div>
        </Section>

        <footer className="foot">
          <p>
            <b>Important notice.</b> Specifications are subject to change without notice, usually for the
            better. Typical values are typical. This datasheet is not an offer of employment, although it is
            compatible with one.
          </p>
          <div className="foot-row">
            <span>
              <a href={profile.github} {...ext}>
                GitHub
              </a>
              <a href={profile.linkedin} {...ext}>
                LinkedIn
              </a>
              <a href={profile.cv} {...ext}>
                Résumé
              </a>
              <a href="#main">Back to page 1</a>
            </span>
            <span style={{ alignSelf: "center" }}>
              MD-2026 · Rev D · © {currentYear} {profile.name}
            </span>
          </div>
        </footer>
      </main>
    </>
  );
}

function ProjectSpecs({ p }: { p: (typeof projects)[number] }) {
  return (
    <dl className="kv">
      {p.stats.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd>
            <b>{s.value}</b>
          </dd>
        </div>
      ))}
      <div>
        <dt>Built with</dt>
        <dd>{p.stack.join(", ")}</dd>
      </div>
      {p.links.length > 0 && (
        <div>
          <dt>Available at</dt>
          <dd>
            {p.links.map((l) => (
              <a key={l.href} className="print-url" href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label} ↗
              </a>
            ))}
          </dd>
        </div>
      )}
    </dl>
  );
}
