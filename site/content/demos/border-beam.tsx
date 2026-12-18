"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { BorderBeam } from "@/components/ui/border-beam"

export function BorderBeamDemo() {
  const full = useCanvasFullscreen()
  const [active, setActive] = React.useState(true)

  return (
    <div className="demo-center">
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: full ? 680 : 340,
          padding: "16px 18px",
          borderRadius: 16,
          background: "var(--surface)",
          border: "1px solid var(--line)",
        }}
      >
        <BorderBeam active={active} duration={4.2} />
        <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: "var(--fg)" }}>
          Agent deployment active
        </p>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--muted)" }}>
          Conic perimeter sweep clips cleanly to any radius.
        </p>
      </div>
      <button className="ctl" onClick={() => setActive((a) => !a)}>
        {active ? "Pause beam" : "Resume beam"}
      </button>
    </div>
  )
}

export default BorderBeamDemo
