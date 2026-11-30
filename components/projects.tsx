import Image from "next/image";
import { projects, type Project } from "@/lib/content";
import { SectionHead } from "./section-head";
import { IndexPreview } from "./index-preview";
import { Arrow } from "./icons";

const byId = (id: string) => projects.find((p) => p.id === id)!;
const statusLabel = (s: Project["status"]) => s.charAt(0).toUpperCase() + s.slice(1);

function ProjectIndex() {
  return (
    <div className="index-wrap">
      <table id="project-index" className="index">
        <caption className="sr-only">Projects, with kind, year and status</caption>
        <thead>
          <tr>
            <th scope="col" className="index-no">
              No.
            </th>
            <th scope="col">Project</th>
            <th scope="col">Kind</th>
            <th scope="col">Year</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p, i) => (
            <tr key={p.id} data-preview={p.id}>
              <td className="index-no num">{String(i + 1).padStart(2, "0")}</td>
              <th scope="row">
                <a href={`#${p.id}`} className="index-name">
                  <span className="swap">
                    <span className="swap-a">{p.name}</span>
                    <span className="swap-b" aria-hidden="true">
                      {p.name}
                    </span>
                  </span>
                </a>
              </th>
              <td>{p.kind}</td>
              <td className="num">{p.year}</td>
              <td>
                <span className={`status status-${p.status.replace(" ", "-")}`}>
                  {statusLabel(p.status)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <IndexPreview targetId="project-index">
        {projects.map((p) => (
          <div key={p.id} className={`plate plate-${p.id}`}>
            {p.shots[0] ? (
              <Image src={p.shots[0].src} alt="" width={p.shots[0].w} height={p.shots[0].h} sizes="360px" />
            ) : (
              <div className="plate-type">
                <span className="plate-num">{p.stats[p.stats.length - 1].value}</span>
                <span className="plate-label">{p.stats[p.stats.length - 1].label}</span>
              </div>
            )}
          </div>
        ))}
      </IndexPreview>
    </div>
  );
}

function OpenArc() {
  const p = byId("openarc");
  const [hero, ...rest] = p.shots;
  return (
    <article id="openarc" className="dark" aria-labelledby="openarc-title">
      <div className="wrap openarc-head">
        <p className="meta">
          {p.kind}, {p.year}. {statusLabel(p.status)}
        </p>
        <h3 id="openarc-title" className="feature-title openarc-title">
          {p.name}, <em>a native Mac browser</em> with 2,600+ tests behind it.
        </h3>
        <p className="feature-dek openarc-dek">{p.pitch}</p>
      </div>

      <figure className="plate-bleed">
        <Image src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} sizes="(min-width: 1600px) 1520px, 96vw" />
        <figcaption className="meta wrap">{hero.alt}</figcaption>
      </figure>

      <div className="wrap openarc-body">
        <div className="openarc-constraint">
          <h4 className="kicker-serif">
            The <em>hard</em> constraint
          </h4>
          <p className="pull">{p.constraint}</p>
        </div>
        <div className="openarc-side">
          <dl className="figures figures-dark">
            {p.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="meta stack">{p.stack.join(", ")}</p>
          <p className="footnote">The source is private, so there is no repo link.</p>
        </div>
      </div>

      <div className="wrap openarc-pair">
        {rest.map((s) => (
          <figure key={s.src}>
            <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 1024px) 46vw, 92vw" />
            <figcaption className="meta">{s.alt}</figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}

function Column({ p }: { p: Project }) {
  return (
    <article id={p.id} className="column" aria-labelledby={`${p.id}-title`}>
      <p className="meta">
        {p.kind}, {p.year}. {statusLabel(p.status)}
      </p>
      <h3 id={`${p.id}-title`} className="column-title">
        {p.name}
      </h3>
      <p className="column-pitch">{p.pitch}</p>
      <p className="column-constraint">
        <em className="serif-em">Why it was hard.</em> {p.constraint}
      </p>
      <dl className="figures figures-small">
        {p.stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
      <p className="meta stack">{p.stack.join(", ")}</p>
      {p.links.length ? (
        <p className="column-links">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} className="link" target="_blank" rel="noopener">
              {l.label} <Arrow />
            </a>
          ))}
        </p>
      ) : null}
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" className="section section-projects" aria-labelledby="projects-title">
      <div className="wrap">
        <SectionHead
          id="projects-title"
          title="Projects"
          dek={
            <>
              Independent work, in <em>Swift, Flutter and Kotlin.</em>
            </>
          }
        />
        <ProjectIndex />
      </div>
      <OpenArc />
      <div className="wrap columns">
        <Column p={byId("notch")} />
        <Column p={byId("applyos")} />
      </div>
    </section>
  );
}
