import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** Imagen que se ve al compartir un enlace (WhatsApp, redes, Google). */
export const OG_SIZE = { width: 1200, height: 630 };

async function fonts() {
  const dir = join(process.cwd(), "src/assets/og");
  const [display, sans] = await Promise.all([readFile(join(dir, "Bricolage-800.ttf")), readFile(join(dir, "Jakarta-600.ttf"))]);
  return [
    { name: "Display", data: display, weight: 800 as const, style: "normal" as const },
    { name: "Sans", data: sans, weight: 600 as const, style: "normal" as const },
  ];
}

export async function ogCard({ kicker, title, chips, emoji }: { kicker: string; title: string; chips: string[]; emoji?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #701a75 100%)",
          color: "white",
          fontFamily: "Sans",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 20,
              background: "linear-gradient(135deg, #6366f1, #a21caf)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Display",
              fontSize: 46,
              position: "relative",
            }}
          >
            M
            <div style={{ position: "absolute", top: 9, right: 9, width: 14, height: 14, borderRadius: 7, background: "#facc15" }} />
          </div>
          <div style={{ fontFamily: "Display", fontSize: 44 }}>Masquedf</div>
          <div style={{ marginLeft: "auto", fontSize: 26, color: "#c7d2fe" }}>{kicker}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          {emoji ? (
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: 40,
                background: "rgba(255,255,255,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 84,
                flexShrink: 0,
              }}
            >
              {emoji}
            </div>
          ) : null}
          <div style={{ fontFamily: "Display", fontSize: title.length > 48 ? 64 : 76, lineHeight: 1.05, letterSpacing: -1.5, display: "flex" }}>{title}</div>
        </div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {chips.map((c, i) => (
            <div
              key={c}
              style={{
                padding: "12px 24px",
                borderRadius: 999,
                fontSize: 28,
                background: i === 0 ? "#facc15" : "rgba(255,255,255,0.14)",
                color: i === 0 ? "#1e1b4b" : "white",
                display: "flex",
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
