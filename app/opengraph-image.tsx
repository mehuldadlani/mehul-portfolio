import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#f4f1ea";
const INK = "#141412";
const MUTED = "#5e5b54";
const ACCENT = "#1f3bff";

/* Google serves TTF to non-browser user agents, which satori can embed. */
async function loadFont(family: string, axis = ""): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}${axis}&display=swap`
    ).then((r) => r.text());
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [serif, serifItalic, sans] = await Promise.all([
    loadFont("Instrument+Serif"),
    loadFont("Instrument+Serif", ":ital@1"),
    loadFont("Schibsted+Grotesk", ":wght@500"),
  ]);
  const fonts = [
    serif && { name: "Instrument Serif", data: serif, style: "normal" as const, weight: 400 as const },
    serifItalic && { name: "Instrument Serif", data: serifItalic, style: "italic" as const, weight: 400 as const },
    sans && { name: "Schibsted Grotesk", data: sans, style: "normal" as const, weight: 500 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; style: "normal" | "italic"; weight: 400 | 500 }[];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "48px 64px 56px",
          backgroundColor: PAPER,
          color: INK,
          fontFamily: "Schibsted Grotesk",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
            paddingBottom: 18,
            borderBottom: `2px solid ${INK}`,
          }}
        >
          <span>Issue №26</span>
          <span>Bangalore, India</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Instrument Serif",
              fontSize: 196,
              lineHeight: 0.9,
              letterSpacing: -4,
            }}
          >
            <span>{profile.first}&nbsp;</span>
            <span style={{ fontStyle: "italic" }}>{profile.last}</span>
          </div>
          <div style={{ display: "flex", marginTop: 32, fontSize: 32, color: MUTED, maxWidth: 980 }}>
            {profile.lead}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26 }}>
          <span>
            {profile.role}, now at {profile.current}
          </span>
          <span style={{ color: ACCENT }}>mehuldadlani.dev</span>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
