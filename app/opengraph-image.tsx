import { ImageResponse } from "next/og";

export const alt = "Mehul Dadlani, Product Engineer. MD-2026 datasheet, Rev D.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#fafaf6";
const INK = "#131311";
const MUTED = "#4b4b45";
const SIGNAL = "#006b3a";
const RULE = "#c8c7bd";

async function loadFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    // non-browser UAs get TTF, which satori can embed
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&display=swap`
    ).then((r) => r.text());
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

const PINS_L = ["VCC", "CV", "EMAIL", "FLUTTER", "SWIFT", "GND"];
const PINS_R = ["NC", "WEB3", "SEC", "CI", "OTA", "KOTLIN"];

export default async function OpengraphImage() {
  const [cond, mono] = await Promise.all([
    loadFont("IBM+Plex+Sans+Condensed", 700),
    loadFont("IBM+Plex+Mono", 500),
  ]);
  const monoFam = mono ? "Plex Mono" : "monospace";
  const condFam = cond ? "Plex Cond" : "sans-serif";

  const pin = (label: string, left: boolean) => (
    <div
      key={label}
      style={{
        display: "flex",
        alignItems: "center",
        flexDirection: left ? "row" : "row-reverse",
        height: 46,
      }}
    >
      <span
        style={{
          width: 96,
          display: "flex",
          justifyContent: left ? "flex-end" : "flex-start",
          fontSize: 17,
          color: INK,
        }}
      >
        {label}
      </span>
      <span
        style={{
          width: 26,
          height: 2,
          backgroundColor: label === "CV" || label === "EMAIL" ? SIGNAL : INK,
          margin: "0 8px",
          display: "flex",
        }}
      />
      <span
        style={{
          width: 18,
          height: 16,
          border: `2px solid ${INK}`,
          backgroundColor: "#efeee7",
          display: "flex",
        }}
      />
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "44px 60px",
          backgroundColor: PAPER,
          color: INK,
          fontFamily: monoFam,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 21,
            color: MUTED,
            paddingBottom: 16,
            borderBottom: `4px solid ${INK}`,
          }}
        >
          <span>MD-2026 · Product Engineer, Mobile &amp; Native</span>
          <span style={{ color: SIGNAL }}>Datasheet Rev D</span>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontFamily: condFam,
                fontWeight: 700,
                fontSize: 128,
                lineHeight: 0.92,
                letterSpacing: -2,
              }}
            >
              <span>Mehul</span>
              <span>Dadlani</span>
            </div>
            <div style={{ display: "flex", marginTop: 26, fontSize: 25, lineHeight: 1.35, color: MUTED }}>
              Mobile, native and the release train behind them. Now at Confido Health.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>{PINS_L.map((p) => pin(p, true))}</div>
            <div
              style={{
                width: 170,
                height: 330,
                backgroundColor: INK,
                borderRadius: 6,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: PAPER,
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 16,
                  left: 18,
                  width: 10,
                  height: 10,
                  borderRadius: 10,
                  backgroundColor: PAPER,
                  display: "flex",
                }}
              />
              <span style={{ fontFamily: condFam, fontWeight: 700, fontSize: 44 }}>MEHUL</span>
              <span style={{ fontSize: 18, marginTop: 6 }}>MD-2026</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>{PINS_R.map((p) => pin(p, false))}</div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 21,
            paddingTop: 16,
            borderTop: `2px solid ${RULE}`,
            color: MUTED,
          }}
        >
          <span>100K+ installs · 50+ releases · 2,600+ tests</span>
          <span>mehuldadlani.dev</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        ...(cond ? [{ name: "Plex Cond", data: cond, weight: 700 as const, style: "normal" as const }] : []),
        ...(mono ? [{ name: "Plex Mono", data: mono, weight: 500 as const, style: "normal" as const }] : []),
      ],
    }
  );
}
