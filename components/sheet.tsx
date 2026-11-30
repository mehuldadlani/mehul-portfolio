import type { ReactNode } from "react";

export function Section({
  id,
  n,
  title,
  alias,
  intro,
  children,
}: {
  id: string;
  n: number;
  title: string;
  alias?: string; // the plain word a recruiter is scanning for
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="sec" aria-labelledby={`${id}-h`}>
      <div className="sec-head">
        <h2 id={`${id}-h`} className="h2">
          <span className="n">{n}</span> {title}
        </h2>
        {alias && <span className="alias">{alias}</span>}
      </div>
      {intro && <p className="sec-intro">{intro}</p>}
      {children}
    </section>
  );
}

export function Sub({
  id,
  n,
  title,
  cond,
  children,
}: {
  id?: string;
  n: string;
  title: string;
  cond?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div id={id} className="sub">
      <h3 className="sub-h">
        <span className="n">{n}</span> {title}
      </h3>
      {cond && <p className="cond">{cond}</p>}
      {children}
    </div>
  );
}

/* Tables scroll inside their own container on small screens, with a visible hint. */
export function TableWrap({
  children,
  label,
  wide,
  hint = true,
}: {
  children: ReactNode;
  label: string;
  wide?: boolean;
  hint?: boolean;
}) {
  return (
    <>
      {hint && <p className={`scroll-hint ${wide ? "w" : "t"}`}>Table scrolls sideways →</p>}
      <div className="scroll-x" data-scroll-x tabIndex={0} role="region" aria-label={label}>
        {children}
      </div>
    </>
  );
}

export function Notes({ items }: { items: ReactNode[] }) {
  return (
    <ol className="notes">
      {items.map((t, i) => (
        <li key={i}>
          <span>({i + 1})</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}

export function Fig({
  n,
  caption,
  well = true,
  grid = false,
  children,
}: {
  n: number;
  caption: ReactNode;
  well?: boolean;
  grid?: boolean;
  children: ReactNode;
}) {
  return (
    <figure className="fig">
      {well ? <div className={`fig-well${grid ? " grid" : ""}`}>{children}</div> : children}
      <figcaption className="figcap">
        <b>Figure {n}.</b> {caption}
      </figcaption>
    </figure>
  );
}

type Blk = { t: string; s?: string; hot?: boolean; nc?: boolean };

/* A signal chain: blocks left to right (top to bottom on phones); an array is a parallel stage. */
export function BlockDiagram({ stages, label }: { stages: (Blk | Blk[])[]; label: string }) {
  return (
    <ol className="bd" aria-label={label}>
      {stages.map((st, i) => (
        <li key={i}>
          {(Array.isArray(st) ? st : [st]).map((b) => (
            <div key={b.t} className={`blk${b.hot ? " hot" : ""}${b.nc ? " nc" : ""}`}>
              <b>{b.t}</b>
              {b.s && <span>{b.s}</span>}
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
}
