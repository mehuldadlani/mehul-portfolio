"use client";

import { useEffect, useRef, useState } from "react";

export type Signal = {
  id: string;
  name: string; // company
  role: string;
  period: string; // human string from content.ts
  start: string; // ISO month
  end: string | null;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ORIGIN = { y: 2023, m: 6 }; // axis starts Jun 2023
const W = 1000;
const X0 = 150;
const X1 = 986;
const CLK_Y = 62;
const ROW = 62;
const AMP = 28;

const idx = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return (y - ORIGIN.y) * 12 + (m - ORIGIN.m);
};
const monthLabel = (i: number) => {
  const t = ORIGIN.m - 1 + i;
  return `${MONTHS[t % 12]} ${ORIGIN.y + Math.floor(t / 12)}`;
};

export function Timing({ signals, now }: { signals: Signal[]; now: string }) {
  const nowIdx = idx(now);
  const total = nowIdx + 3;
  const pm = (X1 - X0) / total;
  const x = (i: number) => X0 + i * pm;
  const base = (k: number) => CLK_Y + ROW * (k + 1);
  const axisY = base(signals.length - 1) + 24;
  const H = axisY + 34;

  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [probe, setProbe] = useState<number | null>(null);
  const [sweep, setSweep] = useState<"idle" | "armed" | "run">("idle");

  // One sweep, the first time the diagram scrolls into view. Without JS it is simply drawn.
  useEffect(() => {
    const el = wrap.current;
    // on narrow screens the diagram scrolls; start at "now", not at 2023
    if (el) el.scrollLeft = el.scrollWidth;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    setSweep("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        // also fires if the reader jumps straight past it
        if (e.intersectionRatio >= 0.3 || e.boundingClientRect.top < 0) {
          setSweep("run");
          io.disconnect();
        }
      },
      { threshold: [0, 0.3] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fromClientX = (clientX: number) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const sx = ((clientX - r.left) / r.width) * W;
    return Math.max(0, Math.min(total - 1, Math.floor((sx - X0) / pm)));
  };

  const level = (s: Signal, i: number) =>
    i >= idx(s.start) && i <= (s.end ? idx(s.end) : nowIdx);

  // year boundaries on the axis
  const years: { i: number; y: number }[] = [];
  for (let i = 0; i <= total; i++) {
    const t = ORIGIN.m - 1 + i;
    if (t % 12 === 0) years.push({ i, y: ORIGIN.y + t / 12 });
  }

  // CLK: one cycle per year, high Jan to Jun
  let clk = `M ${x(0)} ${CLK_Y - 16}`;
  for (let i = 0; i < total; i++) {
    const t = (ORIGIN.m - 1 + i) % 12;
    if (t === 0) clk += ` H ${x(i)} V ${CLK_Y - 16}`;
    if (t === 6) clk += ` H ${x(i)} V ${CLK_Y}`;
  }
  clk += ` H ${x(nowIdx + 1)}`;

  const high = probe === null ? [] : signals.filter((s) => level(s, probe));

  return (
    <div className="fig-well">
      <p className="scroll-hint w" style={{ margin: "8px 12px" }}>
        Diagram scrolls sideways →
      </p>
      <div
        ref={wrap}
        className="timing scroll-x"
        data-scroll-x
        tabIndex={0}
        role="group"
        aria-label="Career timing diagram. Use the left and right arrow keys to move the probe month by month."
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const d = e.key === "ArrowRight" ? 1 : -1;
            setProbe((p) => Math.max(0, Math.min(total - 1, (p ?? nowIdx) + (p === null ? 0 : d))));
          } else if (e.key === "Escape") setProbe(null);
        }}
      >
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          onPointerMove={(e) => setProbe(fromClientX(e.clientX))}
          onPointerDown={(e) => setProbe(fromClientX(e.clientX))}
          onPointerLeave={(e) => e.pointerType === "mouse" && setProbe(null)}
        >
          {/* year grid */}
          {years.map(({ i, y }) => (
            <g key={y}>
              <line x1={x(i)} y1={30} x2={x(i)} y2={axisY} stroke="var(--rule)" strokeDasharray="3 4" />
              <text x={x(i) + 5} y={axisY + 18} fontSize={13} fill="var(--muted)">
                {y}
              </text>
            </g>
          ))}
          <line x1={X0} y1={axisY} x2={X1} y2={axisY} stroke="var(--ink)" strokeWidth={1.5} />
          {Array.from({ length: total + 1 }, (_, i) => (
            <line key={i} x1={x(i)} y1={axisY} x2={x(i)} y2={axisY + ((ORIGIN.m - 1 + i) % 12 === 0 ? 8 : 4)} stroke="var(--ink)" />
          ))}

          {/* signal names */}
          <text x={14} y={CLK_Y - 3} fontSize={13.5} fill="var(--muted)">
            CLK
          </text>
          {signals.map((s, k) => (
            <text key={s.id} x={14} y={base(k) - 8} fontSize={13.5} fontWeight={500} fill="var(--ink)">
              {s.name.toUpperCase()}
            </text>
          ))}

          <g className="sweep" data-state={sweep}>
            <path className="wave" d={clk} style={{ strokeWidth: 1.5, stroke: "var(--muted)" }} />
            {signals.map((s, k) => {
              const b = base(k);
              const hi = b - AMP;
              const a = x(idx(s.start));
              const live = s.end === null;
              const z = x((s.end ? idx(s.end) : nowIdx) + 1);
              return (
                <g key={s.id}>
                  <rect className="wavefill" x={a} y={hi} width={z - a} height={AMP} style={live ? undefined : { fill: "var(--paper-2)" }} />
                  <path
                    className={`wave${live ? " live" : ""}`}
                    d={`M ${X0} ${b} H ${a} V ${hi} H ${z}${live ? "" : ` V ${b} H ${x(nowIdx + 1)}`}`}
                  />
                  {/* the future is not yet characterised */}
                  <line
                    x1={x(nowIdx + 1)}
                    x2={X1}
                    y1={live ? hi : b}
                    y2={live ? hi : b}
                    stroke={live ? "var(--signal)" : "var(--ink)"}
                    strokeWidth={live ? 2.5 : 2}
                    strokeDasharray="5 5"
                  />
                  <text className="halo" x={(a + z) / 2} y={hi - 8} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
                    <tspan className="nm" fontWeight={500} fill="var(--ink)">
                      {s.name.toUpperCase()}{" "}
                    </tspan>
                    {s.period}
                  </text>
                </g>
              );
            })}
          </g>

          {/* now marker */}
          <line x1={x(nowIdx + 1)} y1={30} x2={x(nowIdx + 1)} y2={axisY} stroke="var(--signal)" strokeWidth={1.5} strokeDasharray="2 3" />
          <text x={x(nowIdx + 1)} y={22} textAnchor="middle" fontSize={12.5} fill="var(--signal)" fontWeight={500}>
            now
          </text>

          {/* probe */}
          {probe !== null && (
            <g className="probe" pointerEvents="none">
              <rect x={x(probe)} y={30} width={pm} height={axisY - 30} fill="var(--signal)" opacity={0.1} />
              <line x1={x(probe) + pm / 2} y1={26} x2={x(probe) + pm / 2} y2={axisY + 8} stroke="var(--signal)" strokeWidth={1.5} />
              <path d={`M ${x(probe) + pm / 2 - 5} 20 h 10 l -5 7 z`} fill="var(--signal)" />
              {probe <= nowIdx &&
                signals.map((s, k) => {
                  const h = level(s, probe);
                  return (
                    <rect
                      key={s.id}
                      x={x(probe) + pm / 2 - 4}
                      y={(h ? base(k) - AMP : base(k)) - 4}
                      width={8}
                      height={8}
                      fill={h ? "var(--signal)" : "var(--paper)"}
                      stroke={h ? "var(--signal)" : "var(--ink)"}
                      strokeWidth={1.5}
                    />
                  );
                })}
            </g>
          )}
        </svg>
      </div>
      <div className="readout" aria-live="polite">
        {probe === null ? (
          <span className="idle" style={{ gridColumn: "1 / -1" }}>
            PROBE: hover or tap the diagram to read a month. Arrow keys work once it has focus.
          </span>
        ) : (
          <>
            <span className="at">PROBE @ {monthLabel(probe)}</span>
            <span>
              {probe > nowIdx
                ? "Not yet characterised. Specifications subject to change."
                : high.length === 0
                  ? "All lines low."
                  : high.map((s) => `${s.name.toUpperCase()} = H (${[s.role, s.period].filter(Boolean).join(", ")})`).join("  ·  ")}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
