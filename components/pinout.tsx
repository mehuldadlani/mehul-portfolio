import { profile } from "@/lib/content";

type Pin = { n: number; name: string; desc: string; href?: string };

/* 16-pin DIP, numbered counter-clockwise from the dot, as nature intended. */
export const pins: Pin[] = [
  { n: 1, name: "VCC", desc: "Coffee" },
  { n: 2, name: "CV", desc: "Résumé", href: profile.cv },
  { n: 3, name: "EMAIL", desc: "Say hello", href: `mailto:${profile.email}` },
  { n: 4, name: "GITHUB", desc: `@${profile.githubHandle}`, href: profile.github },
  { n: 5, name: "LINKEDIN", desc: "in/mehuldadlani", href: profile.linkedin },
  { n: 6, name: "FLUTTER", desc: "Dart, Riverpod" },
  { n: 7, name: "SWIFT", desc: "SwiftUI, AppKit" },
  { n: 8, name: "GND", desc: "Bangalore" },
  { n: 9, name: "KOTLIN", desc: "Ktor, PostgreSQL" },
  { n: 10, name: "SDUI", desc: "Server-driven UI" },
  { n: 11, name: "OTA", desc: "Shorebird" },
  { n: 12, name: "CI", desc: "GitHub Actions" },
  { n: 13, name: "GQL", desc: "GraphQL" },
  { n: 14, name: "SEC", desc: "AppSec" },
  { n: 15, name: "WEB3", desc: "Solidity, DID" },
  { n: 16, name: "NC", desc: "No connect" },
];

const PITCH = 46;
const Y0 = 58;
const BX = 170; // body left
const BW = 160;
const BR = BX + BW;

function PinGroup({ pin }: { pin: Pin }) {
  const left = pin.n <= 8;
  const row = left ? pin.n - 1 : 16 - pin.n;
  const y = Y0 + row * PITCH;
  const padX = left ? BX - 20 : BR;
  const x1 = left ? BX - 20 : BR + 20;
  const x2 = left ? BX - 50 : BR + 50;
  const tx = left ? BX - 58 : BR + 58;
  const anchor = left ? "end" : "start";
  const external = pin.href?.startsWith("http");

  const body = (
    <g className="pin">
      <rect className="hit" x={left ? 0 : BR} y={y - PITCH / 2 + 1} width={BX} height={PITCH - 2} />
      <line
        className={`trace ${left ? "l" : "r"}`}
        style={{ "--i": row } as React.CSSProperties}
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
      />
      <rect className="tip" x={x2 - 2.5} y={y - 2.5} width={5} height={5} />
      <rect className="pad" x={padX} y={y - 9} width={20} height={18} />
      <text className="pname" x={tx} y={y - 3} textAnchor={anchor}>
        {pin.name}
      </text>
      <text className="pdesc" x={tx} y={y + 13} textAnchor={anchor}>
        {pin.desc}
        {pin.href ? " ↗" : ""}
      </text>
      <text className="pnum" x={left ? BX + 9 : BR - 9} y={y + 4} textAnchor={left ? "start" : "end"}>
        {pin.n}
      </text>
    </g>
  );

  return pin.href ? (
    <a
      href={pin.href}
      aria-label={`Pin ${pin.n}, ${pin.name}: ${pin.desc}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {body}
    </a>
  ) : (
    body
  );
}

export function Pinout() {
  const H = Y0 + 7 * PITCH + 50;
  return (
    <>
      <svg
        className="pinout"
        viewBox={`0 0 500 ${H}`}
        width={500}
        height={H}
        role="group"
        aria-label="Pin configuration of the MD-2026, a 16-pin package labelled MEHUL. Pins 2 to 5 are links."
      >
        {/* package body */}
        <rect x={BX} y={22} width={BW} height={H - 44} rx={5} fill="var(--chip)" />
        <path d={`M ${BX + BW / 2 - 16} 22 a 16 16 0 0 0 32 0 z`} fill="var(--paper)" />
        <circle cx={BX + 40} cy={Y0 - 16} r={4} fill="var(--paper)" opacity={0.9} />
        <text
          x={BX + BW / 2}
          y={Y0 + 3.5 * PITCH + 9}
          textAnchor="middle"
          fill="var(--paper)"
          style={{ fontFamily: "var(--font-cond)", fontWeight: 700, fontSize: 34, letterSpacing: "0.02em" }}
        >
          MEHUL
        </text>
        <text x={BX + BW / 2} y={Y0 + 4 * PITCH + 5} textAnchor="middle" fill="var(--paper)" fontSize={14}>
          MD-2026
        </text>
        <text x={BX + BW / 2} y={Y0 + 4.5 * PITCH + 4} textAnchor="middle" fill="#b9b8ae" fontSize={12}>
          REV D · BLR
        </text>
        {pins.map((p) => (
          <PinGroup key={p.n} pin={p} />
        ))}
      </svg>

      {/* small screens: the pin functions table */}
      <ul className="pinlist">
        {pins.map((p) => {
          const inner = (
            <>
              <span className="no">{p.n}</span>
              <span className="nm">{p.name}</span>
              <span className="ds">
                {p.desc}
                {p.href ? " ↗" : ""}
              </span>
            </>
          );
          return (
            <li key={p.n}>
              {p.href ? (
                <a
                  className="pinrow"
                  href={p.href}
                  {...(p.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {inner}
                </a>
              ) : (
                <div className="pinrow">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
