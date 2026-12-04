import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Link-preview card (LinkedIn, iMessage, Slack, X). Rendered once at build time.
export const alt = "Shreyas Kambhampati — Computer Science & AI, Northeastern University";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const [serif, sans] = await Promise.all([
    readFile(join(process.cwd(), "assets/og/GeistSerif-Regular.ttf")),
    readFile(join(process.cwd(), "assets/og/Geist-Regular.ttf")),
  ]);

  // ImageResponse cannot read CSS variables; these mirror the Dark theme.
  const ink = "#ecebe9";
  const muted = "#8f8e8b";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "88px 96px",
          background: "linear-gradient(135deg, #1b1b1a 0%, #121212 60%, #0e0e0e 100%)",
          color: ink,
        }}
      >
        <div style={{ display: "flex", fontFamily: "Geist", fontSize: 30, color: ink }}>svk.</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Geist Serif", fontSize: 128, lineHeight: 1.02, letterSpacing: "-0.025em" }}>
            Shreyas
          </div>
          <div style={{ fontFamily: "Geist", fontSize: 112, lineHeight: 1.04, letterSpacing: "-0.04em" }}>
            Kambhampati
          </div>
          <div style={{ fontFamily: "Geist", fontSize: 30, color: muted, marginTop: 36 }}>
            Computer Science & AI student at Northeastern University
          </div>
        </div>
        <div style={{ display: "flex", fontFamily: "Geist", fontSize: 24, color: muted }}>shreyasvk.com</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist Serif", data: serif, style: "normal", weight: 400 },
        { name: "Geist", data: sans, style: "normal", weight: 400 },
      ],
    },
  );
}
