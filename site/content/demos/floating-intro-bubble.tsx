"use client"

import * as React from "react"
import { FloatingIntroBubble } from "@/components/ui/floating-intro-bubble"

export default function Demo() {
  const [n, setN] = React.useState(0)
  const [plays, setPlays] = React.useState(0)
  return (
    <div style={{ display: "grid", gap: 14, minHeight: 260 }}>
      <p style={{ margin: 0, fontSize: 13, opacity: 0.7, maxWidth: 440, lineHeight: 1.6 }}>
        The bubble is <code>position: fixed</code>, so it anchors to the viewport corner rather than this
        card — scroll and it stays put. It appears after a delay, the greeting pops in behind it, and it
        hides itself below 720px.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          onClick={() => setN((v) => v + 1)}
          style={{
            padding: "7px 15px", borderRadius: 999, border: "1px solid currentColor",
            background: "transparent", color: "inherit", font: "inherit", fontSize: 12,
            opacity: 0.75, cursor: "pointer",
          }}
        >
          Replay entrance
        </button>
        <span style={{ fontSize: 12, opacity: 0.6, alignSelf: "center", fontFamily: "var(--mono, monospace)" }}>
          plays: {plays}
        </span>
      </div>
      <FloatingIntroBubble
        key={n}
        name="Denzel Obeng"
        greeting="Hello!"
        caption="Design and product"
        delayMs={700}
        onOpen={() => setPlays((p) => p + 1)}
      />
    </div>
  )
}
