import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = "MehulOS 26: About This Mehul. Mehul Dadlani, Product Engineer.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const WALL = "#E9E1CF";
const PAPER = "#FBF8F1";
const PAPER2 = "#F1EBDD";
const INK = "#1B1A17";
const MUTED = "#5E5A52";
const OXIDE = "#C8452C";
const MUSTARD = "#E8B23A";
const TEAL = "#1F5B57";

async function loadFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    // non-browser UAs get TTF, which satori can embed
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&display=swap`).then((r) => r.text());
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

const arc = (r: number, color: string) => (
  <div
    style={{
      position: "absolute",
      right: -r,
      bottom: -r,
      width: r * 2,
      height: r * 2,
      borderRadius: r,
      backgroundColor: color,
      display: "flex",
    }}
  />
);

const specs: [string, string][] = [
  ["Model", `${profile.role} (2026)`],
  ["Chip", "Flutter + Swift"],
  ["Memory", "100K+ installs"],
  ["Storage", "50+ releases"],
  ["Startup disk", profile.current],
];

export default async function OpengraphImage() {
  const [bold, regular] = await Promise.all([loadFont("Funnel+Display", 700), loadFont("Funnel+Sans", 500)]);
  const fonts = [
    bold && { name: "Funnel Display", data: bold, weight: 700 as const, style: "normal" as const },
    regular && { name: "Funnel Sans", data: regular, weight: 500 as const, style: "normal" as const },
  ].filter((f): f is NonNullable<typeof f> => Boolean(f));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: WALL,
          fontFamily: regular ? "Funnel Sans" : "sans-serif",
          color: INK,
          overflow: "hidden",
        }}
      >
        {arc(520, OXIDE)}
        {arc(360, MUSTARD)}
        {arc(200, TEAL)}

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 24px",
            backgroundColor: PAPER,
            borderBottom: `3px solid ${INK}`,
            fontSize: 20,
          }}
        >
          <span style={{ fontWeight: 700 }}>MehulOS 26</span>
          <span>mehuldadlani.dev</span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 72,
            top: 96,
            width: 760,
            display: "flex",
            flexDirection: "column",
            backgroundColor: PAPER,
            border: `3px solid ${INK}`,
            borderRadius: 20,
            boxShadow: "0 30px 60px -16px rgba(27,26,23,0.5)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: 52,
              display: "flex",
              alignItems: "center",
              backgroundColor: PAPER2,
              borderBottom: `3px solid ${INK}`,
              padding: "0 18px",
              fontSize: 20,
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              {[OXIDE, MUSTARD, "#8FA7A2"].map((c) => (
                <div key={c} style={{ width: 20, height: 20, borderRadius: 6, border: `2.5px solid ${INK}`, backgroundColor: c, display: "flex" }} />
              ))}
            </div>
            <div style={{ flex: 1, display: "flex", justifyContent: "center", marginRight: 76, fontWeight: 700 }}>About This Mehul</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", padding: "30px 40px 34px" }}>
            <div style={{ fontFamily: bold ? "Funnel Display" : "sans-serif", fontSize: 76, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>
              {profile.name}
            </div>
            <div style={{ marginTop: 14, fontSize: 27, color: MUTED }}>
              {`${profile.role} at ${profile.current}, Bangalore`}
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 24, paddingTop: 20, borderTop: "2px solid rgba(27,26,23,0.16)", fontSize: 25 }}>
              {specs.map(([k, v]) => (
                <div key={k} style={{ display: "flex", marginTop: 5 }}>
                  <span style={{ width: 180, color: MUTED }}>{k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
