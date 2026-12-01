import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#f4f1ea";
const INK = "#0b0b0b";
const RED = "#ff2d1a";

/* satori needs a static TTF; Google serves one to non-browser user agents
   (it has no static instance at width 62, so the condensed line uses 75) */
async function loadFont(axes: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@${axes}`).then((r) =>
      r.text(),
    );
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [condensed, wide] = await Promise.all([loadFont("75,900"), loadFont("125,900")]);
  const fonts = [
    condensed && { name: "Condensed", data: condensed, weight: 900 as const, style: "normal" as const },
    wide && { name: "Wide", data: wide, weight: 900 as const, style: "normal" as const },
  ].filter((f) => !!f);
  const wideFamily = wide ? "Wide" : condensed ? "Condensed" : "sans-serif";
  const condFamily = condensed ? "Condensed" : wideFamily;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: PAPER,
          color: INK,
          padding: "36px 48px 0",
          fontFamily: wideFamily,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
            paddingBottom: 14,
            borderBottom: `4px solid ${INK}`,
          }}
        >
          <span>{profile.role}</span>
          <span>Now: {profile.current}</span>
        </div>
        <div style={{ display: "flex", fontSize: wide ? 226 : 300, lineHeight: 1, marginTop: 10, letterSpacing: -2 }}>
          {profile.first.toUpperCase()}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: condFamily,
            fontSize: 288,
            lineHeight: 1,
            marginTop: -40,
            color: RED,
          }}
        >
          {profile.last.toUpperCase()}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: "16px 48px",
            backgroundColor: INK,
            color: PAPER,
            fontSize: 24,
          }}
        >
          <span>100K+ installs, 50+ releases, 2,600+ tests</span>
          <span>mehuldadlani.dev</span>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
