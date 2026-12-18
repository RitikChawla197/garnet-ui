"use client"

import * as React from "react"
import { Spinner, type SpinnerVariant } from "@/components/ui/spinner"

export function SpinnerDemo() {
  const [variant, setVariant] = React.useState<SpinnerVariant>("orbit-beads")
  const [paused, setPaused] = React.useState(false)

  return (
    <div className="demo-center" style={{ gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Spinner size={18} variant={variant} paused={paused} label="Loading preview" />
        <Spinner size={26} variant={variant} paused={paused} />
        <Spinner size={36} variant={variant} paused={paused} />
      </div>
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "center", maxWidth: 320 }}>
        {(
          ["vernier", "ripple", "matrix", "beads", "orbit-beads", "horizon", "gyro", "comet"] as const
        ).map((v) => (
          <button
            key={v}
            type="button"
            className="ctl"
            data-on={variant === v ? "on" : undefined}
            onClick={() => setVariant(v)}
            style={{ textTransform: "capitalize" }}
          >
            {v.replace("-", " ")}
          </button>
        ))}
        <button type="button" className="ctl" onClick={() => setPaused((p) => !p)}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  )
}

export default SpinnerDemo
