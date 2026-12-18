"use client"

import * as React from "react"
import { RevealOnEnter, type RevealDirection } from "@/components/ui/reveal-on-enter"

export function RevealOnEnterDemo() {
  const [dir, setDir] = React.useState<RevealDirection>("up")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <RevealOnEnter
        key={`${dir}-${run}`}
        direction={dir}
        items={[
          { id: "i1", title: "Zero-primitive UI", meta: "React 19" },
          { id: "i2", title: "Blur-to-focus motion", meta: "Spring" },
          { id: "i3", title: "Reduced-motion safe", meta: "A11y" },
        ]}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["up", "left", "right"] as const).map((d) => (
          <button
            key={d}
            className="ctl"
            data-on={dir === d ? "on" : undefined}
            onClick={() => {
              setDir(d)
              setRun((r) => r + 1)
            }}
          >
            {d}
          </button>
        ))}
        <button className="ctl" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
      </div>
    </div>
  )
}

export default RevealOnEnterDemo
