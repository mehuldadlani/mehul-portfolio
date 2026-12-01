import Image from "next/image";
import { projects } from "@/lib/content";
import { Out, Stack, Strip } from "./bits";
import { Halftone } from "./halftone";

const byId = (id: string) => projects.find((p) => p.id === id)!;
const facts = (p: { kind: string; year: string; status: string }) => `${p.kind}, ${p.year}, ${p.status}`;

export function OpenArc() {
  const p = byId("openarc");
  const [main, ...thumbs] = p.shots;
  return (
    <section className="poster cobalt" id="projects" aria-labelledby="h-projects">
      <div className="inner">
        <Strip left={<h2 id="h-projects">Projects</h2>} right="Three of them. One is on pub.dev, two are private repos." />
        <h3 className="d d-c oa-title" id="openarc">
          {p.name}
        </h3>
        <div className="grid oa-grid">
          <div className="oa-copy">
            <p className="meta">{facts(p)}</p>
            <p className="lede">{p.pitch}</p>
            <p className="body">{p.constraint}</p>
            <dl className="stats">
              {p.stats.map((s) => (
                <div key={s.label}>
                  <dd className="d d-c stat-n">{s.value}</dd>
                  <dt className="stat-l">{s.label}</dt>
                </div>
              ))}
            </dl>
            <Stack items={p.stack} />
            <p className="note">The repo is private. The screenshots are real.</p>
          </div>
          <div className="oa-shot" data-k data-scroll-x>
            <Image
              className="tilt"
              src={main.src}
              alt={main.alt}
              width={main.w}
              height={main.h}
              sizes="(min-width: 900px) 62vw, 100vw"
            />
          </div>
        </div>
        <div className="grid oa-thumbs">
          {thumbs.map((s) => (
            <figure key={s.src}>
              <i className="tape" />
              <Halftone label={s.alt}>
                <Image src={s.src} alt="" width={s.w} height={s.h} sizes="(min-width: 900px) 32vw, 100vw" />
              </Halftone>
              <figcaption>{s.alt}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Notch() {
  const p = byId("notch");
  return (
    <section className="poster yellow" id="notch" aria-labelledby="h-notch">
      <div className="inner">
        <Strip left={<p className="strip-h">Projects, continued</p>} right={facts(p)} />
        <h3 className="pill" id="h-notch" data-k>
          <span>{p.name}</span>
        </h3>
        <div className="grid notch-grid">
          <div className="notch-col notch-a">
            <p className="lede">{p.pitch}</p>
            <ul className="shapes" aria-label="Shapes notch derives when the platform gives no exact path">
              <li>
                <i className="shape-capsule" />
                capsule
              </li>
              <li>
                <i className="shape-oval" />
                oval
              </li>
              <li>
                <i className="shape-rect" />
                rounded rect
              </li>
            </ul>
          </div>
          <div className="notch-col notch-b">
            <p className="body">{p.constraint}</p>
            <dl className="stats">
              {p.stats.map((s) => (
                <div key={s.label}>
                  <dd className="d d-c stat-n">{s.value}</dd>
                  <dt className="stat-l">
                    {s.label}
                    {s.label === "dependencies" ? "*" : ""}
                  </dt>
                </div>
              ))}
            </dl>
            <p className="note">* Beyond the Flutter SDK. That one seemed fair.</p>
            <Stack items={p.stack} />
            <div className="links">
              {p.links.map((l) => (
                <a key={l.href} className="lnk" href={l.href}>
                  {l.label} <Out />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ApplyOS() {
  const p = byId("applyos");
  const tests = p.stats[0];
  return (
    <section className="poster" id="applyos" aria-labelledby="h-applyos">
      <div className="inner">
        <Strip left={<p className="strip-h">Projects, continued</p>} right={facts(p)} />
        <div className="grid ap-head">
          <div className="fit ap-word">
            <h3 className="d d-c ap-title" id="h-applyos">
              {p.name}
            </h3>
          </div>
          <div className="fit ap-num">
            <p className="d d-c ap-51">{tests.value}</p>
            <p className="stat-l">{tests.label}</p>
          </div>
        </div>
        <div className="grid ap-grid">
          <p className="lede">{p.pitch}*</p>
          <div className="ap-side">
            <p className="body">{p.constraint}</p>
            <Stack items={p.stack} />
            <p className="note">
              * A job-search tool, on a portfolio. The irony has been noted and left in. The repo is private while
              it is in progress.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
