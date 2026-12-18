"use client"

import * as React from "react"
import { BudgetBurnForecast, type BurnPoint } from "@/components/ui/budget-burn-forecast"

/** Cumulative spend, with the run rate stepping up after day 10. */
function series(rate: number, bump: number): BurnPoint[] {
  const out: BurnPoint[] = []
  let total = 0
  for (let d = 1; d <= 19; d++) {
    total += d > 10 ? rate * bump : rate
    out.push({ label: String(d), spend: Math.round(total) })
  }
  return out
}

const SCENARIOS = {
  "On track": series(300, 1),
  Tight: series(380, 1.2),
  "Over budget": series(460, 1.5),
}

export function BudgetBurnForecastDemo() {
  const [key, setKey] = React.useState<keyof typeof SCENARIOS>("On track")

  return (
    <div className="demo-center">
      <BudgetBurnForecast
        budget={12000}
        points={SCENARIOS[key]}
        periodLength={30}
        title="Inference spend"
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        {(Object.keys(SCENARIOS) as (keyof typeof SCENARIOS)[]).map((k) => (
          <button key={k} className="ctl" data-on={k === key ? "on" : undefined} onClick={() => setKey(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  )
}

export default BudgetBurnForecastDemo
