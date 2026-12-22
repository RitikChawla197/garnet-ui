"use client"

import * as React from "react"
import { NumberScrubber } from "@/components/ui/number-scrubber"

export function NumberScrubberDemo() {
  const [w, setW] = React.useState(240)
  const [r, setR] = React.useState(12)
  const [o, setO] = React.useState(0.8)

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
        <NumberScrubber value={w} onValueChange={setW} label="Width" suffix="px" min={40} max={600} />
        <NumberScrubber value={r} onValueChange={setR} label="Radius" suffix="px" min={0} max={48} />
        <NumberScrubber value={o} onValueChange={setO} label="Opacity" min={0} max={1} step={0.05} />
        <div
          style={{
            width: Math.min(w, 300),
            height: 54,
            borderRadius: r,
            opacity: o,
            background: "linear-gradient(120deg, var(--accent, #be123c), #4338ca)",
            transition: "none",
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

export default NumberScrubberDemo
