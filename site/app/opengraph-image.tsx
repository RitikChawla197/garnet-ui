import { ImageResponse } from "next/og"
import { ENTRIES } from "@/content/catalogue"

export const alt = "Garnet UI — The AI interface components nobody ships"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

const FACETS: Array<[string, string]> = [
  ["32,4 32,10.25 13.5,21 8,18", "#FDA4AF"],
  ["32,10.25 32,16.5 19,24 13.5,21", "#E11D48"],
  ["32,4 56,18 51,20.25 32,10.25", "#FB7185"],
  ["32,10.25 51,20.25 46,22.5 32,16.5", "#BE123C"],
  ["8,18 13.5,21 13.5,43 8,46", "#F43F5E"],
  ["13.5,21 19,24 19,40 13.5,43", "#9F1239"],
  ["8,46 13.5,43 32,53.75 32,60", "#BE123C"],
  ["13.5,43 19,40 32,47.5 32,53.75", "#E11D48"],
  ["32,60 32,53.75 50.5,43 56,46", "#6D0D2A"],
  ["32,53.75 32,47.5 45,40 50.5,43", "#9F1239"],
  ["56,46 50.5,43 50.5,36 56,32", "#881337"],
  ["50.5,43 45,40 50.5,36", "#BE123C"],
  ["56,32 50.5,36 28.5,36 33,32", "#FB7185"],
  ["50.5,36 45,40 33,40 28.5,36", "#881337"],
]

export default function OpenGraphImage() {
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
          backgroundColor: "#08080a",
          backgroundImage:
            "radial-gradient(circle at 50% 115%, rgba(228,70,111,0.45) 0%, rgba(136,19,55,0.2) 45%, transparent 72%)",
          color: "#ededf0",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg viewBox="0 0 64 64" width="52" height="52" fill="none">
              {FACETS.map(([points, fill], idx) => (
                <polygon key={idx} points={points} fill={fill} />
              ))}
            </svg>
            <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.03em" }}>
              Garnet UI
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.14)",
              backgroundColor: "rgba(16,16,19,0.85)",
              fontSize: 20,
              color: "#a1a1aa",
            }}
          >
            {ENTRIES.length} components · MIT
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 960 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
            }}
          >
            <span>The AI interface components&nbsp;</span>
            <span style={{ color: "#e4466f" }}>nobody ships.</span>
          </div>
          <span style={{ fontSize: 28, color: "#9a9aa6", lineHeight: 1.4 }}>
            Tool calls, reasoning streams, citations, timelines, diffs &amp; token meters for shadcn.
          </span>
        </div>

        {/* Bottom footer bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: 24,
            fontSize: 22,
            color: "#8a8a96",
          }}
        >
          <span>Faceted Components</span>
          <span>React + Motion · No primitives</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
