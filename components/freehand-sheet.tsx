import { FreehandStart } from "@/components/freehand-start";

const SPECIMEN =
  "M121.9 43.5L128.5 48.0L133.9 53.7L138.4 59.9L142.4 66.0L146.6 71.7L151.3 77.4L156.7 83.5L161.9 90.5L166.1 98.6L168.4 107.5L168.2 116.7L165.4 125.4L160.7 133.3L154.6 140.1L147.9 145.9L140.8 150.8L133.3 154.9L125.5 157.9L117.3 159.4L109.1 159.3L101.3 157.7L94.0 155.2L87.2 152.5L80.5 150.0L73.7 148.0L66.3 146.0L58.5 143.3L51.0 139.3L44.6 133.6L39.9 126.4L37.3 118.3L36.5 109.8L36.9 101.4L37.9 93.2L39.1 85.1L40.8 77.0L43.2 68.8L46.9 61.1L52.2 54.2L58.9 48.8L66.5 44.9L74.6 42.3L82.7 40.7L90.7 39.6L98.7 39.0L106.7 39.2L114.5 40.6L123.0 40.8L129.9 45.4";

const SHAPES = [
  { name: "Circle", d: "M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z" },
  { name: "Straight line", d: "M3 16 17 4" },
  { name: "Right angle", d: "M4 3v14h13M4 12h5v5" },
  { name: "Square", d: "M4 4h12v12H4Z" },
];

/* The footer game, at rest. Everything here is server HTML; the board only
   comes alive once components/freehand.ts has been fetched. */
export function FreehandSheet() {
  return (
    <section data-fh="root" data-qa="freehand" data-state="idle" aria-labelledby="fh-title" className="fh paper sheet">
      <div className="fh-frame">
        <div className="fh-main">
          <div data-fh="board" className="fh-board" tabIndex={-1} aria-describedby="fh-how">
            {/* a specimen attempt, already inspected */}
            <svg data-fh="specimen" className="fh-specimen" viewBox="0 0 200 200" aria-hidden>
              <g fill="none" stroke="var(--redline)" strokeWidth="1.25">
                <circle cx="102" cy="100" r="62" strokeDasharray="5 4" />
                <path d="M94 100h16M102 92v16M102 100 146 56" />
              </g>
              <path d={SPECIMEN} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <text x="150" y="48" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--accent)">
                ±1.9 mm
              </text>
              <g transform="rotate(-7 150 172)" fill="none" stroke="var(--redline)">
                <rect x="112" y="158" width="78" height="26" strokeWidth="2" />
                <rect x="115.5" y="161.5" width="71" height="19" strokeWidth="0.8" />
                <text x="151" y="176.5" textAnchor="middle" fill="var(--redline)" stroke="none" fontFamily="var(--font-display)" fontWeight="700" fontSize="13" letterSpacing="2">
                  REVISE
                </text>
              </g>
            </svg>
            <svg data-fh="ink" className="fh-ink" aria-hidden />
            <p className="fh-task">
              <span data-fh="sheet" className="field">
                Sheet 1 of 4
              </span>
              <span data-fh="ask" className="fh-ask">
                Draw a circle
              </span>
            </p>
            <p className="fh-clock num" aria-hidden>
              <span data-fh="clock">20 s</span>
            </p>
            <span data-fh="stamp" className="fh-stamp" hidden />
            <i data-fh="bar" className="fh-bar" aria-hidden />
          </div>
          <div className="fh-row">
            <p data-fh="status" data-qa="fh-status" aria-live="polite" className="fh-status">
              Awaiting a draughtsman.
            </p>
            <noscript>
              <p className="fh-status">The pencil needs JavaScript. The rest of the drawing does not.</p>
            </noscript>
            <div data-fh="actions" className="fh-actions">
              <FreehandStart />
            </div>
          </div>
        </div>

        <div className="fh-tb">
          <div className="fh-head">
            <h3 id="fh-title" className="font-display text-2xl font-bold leading-none">
              Freehand tolerance
            </h3>
            <p className="fh-lead mt-2 text-sm leading-snug text-muted">Four shapes, drawn by hand and inspected against the ideal. No ruler. No compass.</p>
          </div>
          <ol className="fh-cells" aria-label="Sheets">
            {SHAPES.map((s) => (
              <li key={s.name}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                  <path d={s.d} />
                </svg>
                <span className="sr-only">{s.name}</span>
                <span data-fh="cell" className="num">
                  –
                </span>
              </li>
            ))}
          </ol>
          <dl className="fh-fields">
            <div>
              <dt className="field">Deviation</dt>
              <dd data-fh="dev" className="num">
                –
              </dd>
            </div>
            <div>
              <dt className="field">Total</dt>
              <dd data-fh="total" data-qa="fh-total" className="num">
                –
              </dd>
            </div>
            <div>
              <dt className="field">Best</dt>
              <dd data-fh="best" data-qa="fh-best" className="num">
                –
              </dd>
            </div>
          </dl>
          <p id="fh-how" className="fh-how text-sm leading-snug text-muted">
            Draw on the sheet with a mouse or a finger. 20 s a sheet.
            <span className="fh-keys"> Keyboard: Space puts the pen down, ← and → steer, Space lifts it. Esc quits.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
