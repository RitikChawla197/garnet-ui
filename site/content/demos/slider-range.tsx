"use client"

import * as React from "react"
import { SliderRange } from "@/components/ui/slider-range"

export function SliderRangeDemo() {
  const [mode, setMode] = React.useState<"range" | "single">("range")
  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <SliderRange
        key={mode}
        mode={mode}
        label="Latency window"
        min={0}
        max={100}
        step={5}
        defaultValue={[20, 75]}
        ticks={[0, 25, 50, 75, 100]}
        unit="ms"
      />
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" className="ctl" data-on={mode === "range" ? "on" : undefined} onClick={() => setMode("range")}>
          Dual handle
        </button>
        <button type="button" className="ctl" data-on={mode === "single" ? "on" : undefined} onClick={() => setMode("single")}>
          Single handle
        </button>
      </div>
    </div>
  )
}

export default SliderRangeDemo
