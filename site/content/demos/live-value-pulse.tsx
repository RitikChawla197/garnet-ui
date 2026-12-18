"use client"

import * as React from "react"
import { LiveValuePulse } from "@/components/ui/live-value-pulse"

export function LiveValuePulseDemo() {
  const [tps, setTps] = React.useState(142.8)
  const [auto, setAuto] = React.useState(false)

  React.useEffect(() => {
    if (!auto) return
    const id = window.setInterval(() => {
      setTps((v) => Number(Math.max(60, Math.min(240, v + (Math.random() - 0.44) * 26)).toFixed(1)))
    }, 1350)
    return () => window.clearInterval(id)
  }, [auto])

  const nudge = (delta: number) => {
    setTps((v) => Number(Math.max(40, v + delta).toFixed(1)))
  }

  return (
    <div className="demo-center" style={{ gap: 12 }}>
      <LiveValuePulse
        label="Stream Throughput"
        value={tps}
        decimals={1}
        unit="tok / sec"
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => nudge(18.4)}>+ Spike</button>
        <button className="ctl" onClick={() => nudge(-12.6)}>- Drop</button>
        <button className="ctl" data-on={auto ? "on" : undefined} onClick={() => setAuto((a) => !a)}>
          {auto ? "Auto: On" : "Auto stream"}
        </button>
      </div>
    </div>
  )
}

export default LiveValuePulseDemo
