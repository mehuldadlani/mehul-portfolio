import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { profile } from "@/lib/content";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Same tokens as app/globals.css (default ink: Cobalt). */
const C0 = "#0f1c36";
const C1 = "#265790";
const PAPER = "#f3f6fa";

async function font(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    // non-browser UAs get TTF, which satori can embed
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&display=swap`, {
      signal: AbortSignal.timeout(4000),
    }).then((r) => r.text());
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    return url ? await fetch(url, { signal: AbortSignal.timeout(4000) }).then((r) => r.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [display, text, poster] = await Promise.all([
    font("Anybody", 900),
    font("Schibsted+Grotesk", 500),
    readFile(path.join(process.cwd(), "public/plate/poster.png")).catch(() => null),
  ]);
  const plate = poster ? `data:image/png;base64,${poster.toString("base64")}` : null;
  const fonts = [
    display && { name: "Anybody", data: display, weight: 900 as const, style: "normal" as const },
    text && { name: "Schibsted", data: text, weight: 500 as const, style: "normal" as const },
  ].filter((f): f is NonNullable<typeof f> => Boolean(f));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: PAPER,
          color: C0,
          fontFamily: text ? "Schibsted" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 64px 64px", width: 690 }}>
          <div style={{ display: "flex", fontSize: 26 }}>
            {profile.role}, {profile.location}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontFamily: display ? "Anybody" : "sans-serif",
                fontWeight: 900,
                fontSize: 112,
                lineHeight: 0.92,
                letterSpacing: -2,
                textTransform: "uppercase",
              }}
            >
              <span>{profile.first}</span>
              <span>{profile.last}</span>
            </div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 31, lineHeight: 1.3, maxWidth: 600 }}>{profile.lead}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 26 }}>
            <div style={{ width: 18, height: 18, backgroundColor: C1, marginRight: 14 }} />
            Now building at {profile.current}
          </div>
        </div>
        <div style={{ display: "flex", flex: 1, padding: "64px 64px 64px 40px" }}>
          <div
            style={{
              display: "flex",
              flex: 1,
              border: `4px solid ${C0}`,
              backgroundColor: C0,
              backgroundImage: plate ? `url(${plate})` : undefined,
              backgroundSize: "720px 880px",
              backgroundPosition: "center",
            }}
          />
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
