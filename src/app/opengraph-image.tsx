import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import path from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Persona AM — Utilitas Alight Motion oleh TinoXD";

const fontPath = path.join(
  process.cwd(),
  "assets/space-grotesk-700.ttf",
);

export default function OpengraphImage() {
  const font = readFileSync(fontPath);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0a0b",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          padding: 72,
          color: "#f4f4f5",
          fontFamily: "Space Grotesk",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32" fill="none">
            <rect
              x="1.5"
              y="1.5"
              width="29"
              height="29"
              rx="7"
              stroke="#f4f4f5"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
            <rect x="7" y="9" width="12" height="3.4" rx="1.7" fill="#f4f4f5" />
            <rect x="11" y="15.3" width="14" height="3.4" rx="1.7" fill="#f4f4f5" fillOpacity="0.45" />
            <rect x="7" y="21.6" width="9" height="3.4" rx="1.7" fill="#f4f4f5" fillOpacity="0.65" />
            <rect x="22.6" y="7" width="2.2" height="18" rx="1.1" fill="#c6f24e" />
          </svg>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>
            Persona&nbsp;<span style={{ color: "#c6f24e" }}>AM</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, letterSpacing: -2, lineHeight: 1.1 }}>
            Pencari preset &amp; utilitas
            <br />
            Alight Motion
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#a1a1aa" }}>
            Dari link TikTok ke preset — cepat, lokal, tanpa login.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 26,
          }}
        >
          <div style={{ display: "flex", fontSize: 24, color: "#a1a1aa" }}>
            Developer: <span style={{ color: "#f4f4f5", fontWeight: 700 }}>TinoXD</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              letterSpacing: 2,
              color: "#71717a",
              textTransform: "uppercase",
            }}
          >
            Proyek independen · Berafiliasi dengan Alight Motion / TikTok
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Space Grotesk",
          data: font as unknown as ArrayBuffer,
          weight: 700,
          style: "normal",
        },
      ],
    },
  );
}
