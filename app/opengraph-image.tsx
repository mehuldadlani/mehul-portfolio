import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#0e0e0f";
const FG = "#f2f1ec";
const MUTED = "#a9a8a1";
const SIGNAL = "#d4ff3a";

async function loadFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    // non-browser UAs get TTF from Google Fonts, which satori can embed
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

export default async function OpengraphImage() {
  const [display, dot] = await Promise.all([
    loadFont("Bricolage+Grotesque", 800),
    loadFont("Doto", 900),
  ]);
  const fonts = [
    display && { name: "Bricolage", data: display, weight: 800 as const, style: "normal" as const },
    dot && { name: "Doto", data: dot, weight: 900 as const, style: "normal" as const },
  ].filter((f): f is NonNullable<typeof f> => Boolean(f));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: BG,
          color: FG,
          fontFamily: display ? "Bricolage" : "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: dot ? "Doto" : "monospace",
            fontSize: 30,
            color: SIGNAL,
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ width: 18, height: 18, borderRadius: 18, backgroundColor: SIGNAL }} />
            NOW {profile.current.toUpperCase()}
          </span>
          <span>BANGALORE IST</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 196,
              fontWeight: 800,
              lineHeight: 0.84,
              letterSpacing: -9,
            }}
          >
            <span>{profile.first}</span>
            <span>{profile.last}</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 32,
            color: MUTED,
          }}
        >
          <span style={{ color: FG }}>{profile.role}. Mobile, native, release trains.</span>
          <span>mehuldadlani.dev</span>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
