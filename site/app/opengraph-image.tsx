import { ImageResponse } from "next/og"
import { ENTRIES } from "@/content/catalogue"
import { GARNET_FACETS } from "@/lib/brand"

export const alt = "Garnet UI — The interface details nobody ships"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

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
              {GARNET_FACETS.map(([points, fill], idx) => (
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
            <span>The interface details&nbsp;</span>
            <span style={{ color: "#e4466f" }}>nobody ships.</span>
          </div>
          <span style={{ fontSize: 28, color: "#9a9aa6", lineHeight: 1.4 }}>
            OTP inputs, toasts, tooltips, AI tool calls, timelines &amp; more for shadcn.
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
