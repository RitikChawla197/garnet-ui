"use client"

import * as React from "react"
import { HatchedFrame } from "@/components/ui/hatched-frame"

export default function Demo() {
  const [edges, setEdges] = React.useState<"block" | "all">("block")
  const [crop, setCrop] = React.useState(true)
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <HatchedFrame edges={edges} cropMarks={crop}>
        <div style={{ display: "grid", gap: 10, placeItems: "center", padding: "34px 20px", textAlign: "center" }}>
          <span
            style={{
              padding: "4px 11px", fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase",
              boxShadow: "inset 0 0 0 1px color-mix(in srgb, currentColor 22%, transparent)",
            }}
          >
            Join the early access
          </span>
          <span style={{ fontSize: 26, letterSpacing: "-0.04em", lineHeight: 1.1, maxWidth: 360 }}>
            We&rsquo;re getting ready to launch soon
          </span>
        </div>
      </HatchedFrame>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {(["block", "all"] as const).map((e) => (
          <button
            key={e}
            onClick={() => setEdges(e)}
            style={{
              padding: "6px 13px", borderRadius: 999, font: "inherit", fontSize: 12, cursor: "pointer",
              border: "1px solid currentColor", background: edges === e ? "currentColor" : "transparent",
              color: "inherit", filter: edges === e ? "invert(1)" : "none", opacity: 0.85,
            }}
          >
            edges: {e}
          </button>
        ))}
        <button
          onClick={() => setCrop((c) => !c)}
          style={{
            padding: "6px 13px", borderRadius: 999, border: "1px solid currentColor",
            background: "transparent", color: "inherit", font: "inherit", fontSize: 12, opacity: 0.75, cursor: "pointer",
          }}
        >
          crop marks: {crop ? "on" : "off"}
        </button>
      </div>
    </div>
  )
}
