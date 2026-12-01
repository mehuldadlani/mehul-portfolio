import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const alt = "Mehul Dadlani, Product Engineer: player card on the MD-26 Pocket";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#15123A";
const DEVICE = "#2C2575";
const VOID = "#0E0B26";
const SCREEN = "#F4E9CF";
const INK = "#1B1645";
const INK2 = "#4A4280";
const HOT = "#FF6B8B";
const HOT_INK = "#C2214A";
const MINT = "#7EE0B0";

async function loadFont(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch("https://fonts.googleapis.com/css2?family=Jersey+10&display=swap").then((r) => r.text());
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const font = await loadFont();
  const stats: [string, number, string][] = [
    ["FLUTTER", 9, "100K+ installs"],
    ["SHIPPING", 9, "50+ releases"],
    ["SWIFT", 8, "2,600+ tests"],
  ];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: NIGHT, padding: 40, fontFamily: font ? "Jersey 10" : "monospace" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: DEVICE, padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#C9C1E6", fontSize: 28, marginBottom: 16 }}>
            <div style={{ width: 12, height: 12, background: HOT, display: "flex" }} />
            MD-26 POCKET
          </div>
          <div style={{ flex: 1, display: "flex", background: VOID, padding: 14 }}>
            <div style={{ flex: 1, display: "flex", justifyContent: "space-between", background: SCREEN, padding: "32px 48px", color: INK }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 34, color: HOT_INK }}>PLAYER 1</div>
                <div style={{ fontSize: 118, lineHeight: 0.82, marginTop: 10, display: "flex", flexDirection: "column" }}>
                  <span>{profile.first}</span>
                  <span style={{ color: HOT_INK }}>{profile.last}</span>
                </div>
                <div style={{ display: "flex", gap: 28, marginTop: 22, fontSize: 30 }}>
                  <span style={{ color: INK2 }}>CLASS</span>
                  <span>Product Engineer</span>
                </div>
                <div style={{ display: "flex", gap: 28, marginTop: 2, fontSize: 30 }}>
                  <span style={{ color: INK2 }}>GUILD</span>
                  <span>Confido Health</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
                {stats.map(([n, f, r]) => (
                  <div key={n} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", fontSize: 28, color: INK2 }}>{n}</div>
                    <div style={{ display: "flex", gap: 3 }}>
                      {Array.from({ length: 10 }, (_, i) => (
                        <div key={i} style={{ width: 18, height: 22, background: i < f ? MINT : "#D9CCAE", display: "flex" }} />
                      ))}
                    </div>
                    <div style={{ display: "flex", fontSize: 28 }}>{r}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, color: "#F8EED8", fontSize: 32 }}>
            <span>PRESS START</span>
            <span>mehuldadlani.dev</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Jersey 10", data: font, weight: 400, style: "normal" }] : undefined }
  );
}
