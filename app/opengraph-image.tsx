import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = "Mehul Dadlani, Product Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* same values as the tokens in globals.css */
const FIELD = "#14438f";
const INK = "#f3f6fb";
const MUTED = "#c9d9f3";
const REDLINE = "#ff6b4a";
const NIGHT = "#0a1f3d";
const LINE = "rgba(226, 238, 255, 0.42)";
const GRID = "rgba(226, 238, 255, 0.11)";

async function loadFont(): Promise<ArrayBuffer | null> {
  try {
    // non-browser UAs (node fetch default) get TTF, which satori can embed
    const css = await fetch(
      "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&display=swap"
    ).then((r) => r.text());
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const font = await loadFont();
  const cell = (label: string, value: string, flex: number, last = false) => (
    <div style={{ display: "flex", flexDirection: "column", flex, padding: "14px 20px", borderRight: last ? "none" : `1px solid ${LINE}` }}>
      <span style={{ fontSize: 16, letterSpacing: 1.5, color: MUTED }}>{label}</span>
      <span style={{ fontSize: 26, color: INK, marginTop: 6 }}>{value}</span>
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
          justifyContent: "space-between",
          padding: 64,
          backgroundColor: FIELD,
          backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
          fontFamily: font ? "JetBrains Mono" : "monospace",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 150, fontWeight: 500, lineHeight: 0.92, letterSpacing: -6, color: INK }}>
            <span>MEHUL</span>
            <span>DADLANI</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", width: 640, marginTop: 22, color: MUTED, fontSize: 18 }}>
            <div style={{ display: "flex", flex: 1, height: 2, backgroundColor: MUTED }} />
            <span style={{ padding: "0 16px" }}>{profile.role.toUpperCase()}</span>
            <div style={{ display: "flex", flex: 1, height: 2, backgroundColor: MUTED }} />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "stretch", border: `1px solid ${LINE}`, backgroundColor: "rgba(12, 47, 107, 0.7)" }}>
          {cell("DRAWN BY", profile.name, 3)}
          {cell("CURRENTLY", profile.current, 3)}
          {cell("LOCATION", profile.location, 3)}
          <div style={{ display: "flex", alignItems: "center", padding: "0 26px", backgroundColor: REDLINE, color: NIGHT, fontSize: 26 }}>
            mehuldadlani.dev
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: "JetBrains Mono", data: font, weight: 500, style: "normal" }] : undefined,
    }
  );
}
