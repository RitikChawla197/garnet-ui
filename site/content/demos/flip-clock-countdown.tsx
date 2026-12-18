"use client"

import * as React from "react"
import { FlipClockCountdown } from "@/components/ui/flip-clock-countdown"

export function FlipClockCountdownDemo() {
  // Resolved after mount so the demo never disagrees with server markup.
  const [target, setTarget] = React.useState<number | null>(null)
  React.useEffect(() => setTarget(Date.now() + 1000 * 60 * 60 * 51 + 1000 * 37), [])

  return (
    <div className="demo-center">
      {target === null ? (
        <FlipClockCountdown to={0} completeLabel="" size={58} />
      ) : (
        <FlipClockCountdown to={target} size={58} />
      )}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setTarget(Date.now() + 1000 * 60 * 60 * 51)}>
          51 hours
        </button>
        <button className="ctl" onClick={() => setTarget(Date.now() + 1000 * 12)}>
          12 seconds
        </button>
        <button className="ctl" onClick={() => setTarget(Date.now() - 1000)}>
          Elapsed
        </button>
      </div>
    </div>
  )
}

export default FlipClockCountdownDemo
