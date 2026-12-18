"use client"

import * as React from "react"
import { NumberTicker } from "@/components/ui/number-ticker"

export function NumberTickerDemo() {
  const [target, setTarget] = React.useState(12840)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <div style={{ textAlign: "center" }}>
        <NumberTicker value={target} prefix="$" duration={0.95} className="ctl-num" />
        <div style={{ marginTop: 4, fontSize: 12, color: "var(--muted, #8a8a96)" }}>
          Monthly registry savings · <NumberTicker value={99.8} decimals={1} suffix="%" triggerOnView={false} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setTarget(12840)}>$12,840</button>
        <button className="ctl" onClick={() => setTarget(48920)}>$48,920</button>
        <button className="ctl" onClick={() => setTarget(2450)}>$2,450</button>
      </div>
    </div>
  )
}

export default NumberTickerDemo
