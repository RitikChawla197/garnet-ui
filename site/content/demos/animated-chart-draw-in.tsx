"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { AnimatedChartDrawIn } from "@/components/ui/animated-chart-draw-in"

export function AnimatedChartDrawInDemo() {
  const full = useCanvasFullscreen()
  const [variant, setVariant] = React.useState<"line" | "bar">("line")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AnimatedChartDrawIn
        key={`${variant}-${run}`}
        variant={variant}
        title="Token Throughput"
        unit=" tok/s"
        height={full ? 186 : 102}
        data={[
          { label: "Mon", value: 94 },
          { label: "Tue", value: 128 },
          { label: "Wed", value: 112 },
          { label: "Thu", value: 164 },
          { label: "Fri", value: 189 },
        ]}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={variant === "line" ? "on" : undefined} onClick={() => setVariant("line")}>
          Line
        </button>
        <button className="ctl" data-on={variant === "bar" ? "on" : undefined} onClick={() => setVariant("bar")}>
          Bar
        </button>
        <button className="ctl" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
      </div>
    </div>
  )
}

export default AnimatedChartDrawInDemo
