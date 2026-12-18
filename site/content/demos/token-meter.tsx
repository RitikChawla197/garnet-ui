"use client"

import * as React from "react"
import { TokenMeter } from "@/components/ui/token-meter"

export function MeterDemo() {
  const [used, setUsed] = React.useState(48200)
  return (
    <div className="demo-center">
      <TokenMeter used={used} limit={200000} label="Context" cost={used * 0.000009} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setUsed(48200)}>48k</button>
        <button className="ctl" onClick={() => setUsed(154000)}>154k · warn</button>
        <button className="ctl" onClick={() => setUsed(189500)}>189k · danger</button>
      </div>
    </div>
  )
}

export default MeterDemo
