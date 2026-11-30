import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#f3f4f7";
const INK = "#0d0e12";
const MUTED = "#525866";
const ACCENT = "#a3114a";
const WALL = "linear-gradient(178deg, #22091c 0%, #4f1038 26%, #a3154f 55%, #e3365f 78%, #ff7a3d 100%)";

async function loadFont(weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Funnel+Display:wght@${weight}&display=swap`).then((r) =>
      r.text(),
    );
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    return url ? await fetch(url).then((r) => r.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

function Note({ app, title, tint, letter }: { app: string; title: string; tint: string; letter: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        borderRadius: 18,
        background: "rgba(250,248,252,0.86)",
        color: INK,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 34,
          height: 34,
          borderRadius: 9,
          background: tint,
          color: "#fff",
          fontSize: 18,
        }}
      >
        {letter}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 13, color: MUTED }}>{app}</span>
        <span style={{ fontSize: 17 }}>{title}</span>
      </div>
    </div>
  );
}

export default async function OpengraphImage() {
  const [semi, bold] = await Promise.all([loadFont(500), loadFont(700)]);
  const fonts = [
    semi && { name: "Funnel Display", data: semi, weight: 500 as const, style: "normal" as const },
    bold && { name: "Funnel Display", data: bold, weight: 700 as const, style: "normal" as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; weight: 500 | 700; style: "normal" }[];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 90px",
          background: BG,
          fontFamily: fonts.length ? "Funnel Display" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <span style={{ fontSize: 26, color: ACCENT, fontWeight: 500 }}>Now at {profile.current}</span>
          <span style={{ fontSize: 96, fontWeight: 700, color: INK, letterSpacing: -3, lineHeight: 1, marginTop: 18 }}>
            {profile.name}
          </span>
          <span style={{ fontSize: 34, color: INK, fontWeight: 500, marginTop: 20 }}>{profile.role}, Bangalore</span>
          <span style={{ fontSize: 26, color: MUTED, marginTop: 14, lineHeight: 1.35 }}>
            100K+ installs. 50+ releases. Native Mac software in Swift.
          </span>
        </div>
        <div
          style={{
            display: "flex",
            width: 290,
            height: 560,
            padding: 9,
            borderRadius: 54,
            background: "linear-gradient(145deg, #f6f6f8, #c9cad2 30%, #ededf1 55%, #aeb0b8)",
            boxShadow: "0 30px 60px -20px rgba(60,10,40,0.45)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
              height: "100%",
              borderRadius: 46,
              border: "8px solid #060607",
              background: WALL,
              padding: "22px 12px",
              color: "#fff",
            }}
          >
            <div style={{ display: "flex", width: 86, height: 26, borderRadius: 14, background: "#000" }} />
            <span style={{ fontSize: 16, marginTop: 30, opacity: 0.9 }}>Bangalore time</span>
            <span style={{ fontSize: 78, fontWeight: 500, lineHeight: 1 }}>9:41</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", marginTop: "auto" }}>
              <Note app="Confido Health" title="You started a new job" tint={INK} letter="C" />
              <Note app="Klydo" title="100K+ installs" tint="#d81b60" letter="K" />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
