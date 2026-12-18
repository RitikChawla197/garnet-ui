"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { AnimatedGlobe } from "@/components/ui/animated-globe"

export function AnimatedGlobeDemo() {
  const full = useCanvasFullscreen()
  const [focusId, setFocusId] = React.useState("sfo")
  const [autoRotate, setAutoRotate] = React.useState(true)

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ width: full ? "min(560px, 68dvh)" : 186 }}>
        <AnimatedGlobe focusId={focusId} autoRotate={autoRotate} />
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {[
          { id: "sfo", label: "San Francisco" },
          { id: "fra", label: "Frankfurt" },
          { id: "tyo", label: "Tokyo" },
        ].map((loc) => (
          <button
            key={loc.id}
            className="ctl"
            data-on={focusId === loc.id ? "on" : undefined}
            onClick={() => setFocusId(loc.id)}
          >
            {loc.label}
          </button>
        ))}
        <button
          className="ctl"
          data-on={!autoRotate ? "on" : undefined}
          onClick={() => setAutoRotate((v) => !v)}
        >
          {autoRotate ? "Pause" : "Spin"}
        </button>
      </div>
    </div>
  )
}

export default AnimatedGlobeDemo
