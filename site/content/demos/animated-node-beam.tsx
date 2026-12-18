"use client"

import * as React from "react"
import { AnimatedNodeBeam } from "@/components/ui/animated-node-beam"

export function AnimatedNodeBeamDemo() {
  const [reverse, setReverse] = React.useState(false)
  const [active, setActive] = React.useState("hub")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AnimatedNodeBeam
        reverse={reverse}
        activeNodeId={active}
        onSelectNode={setActive}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          className="ctl"
          data-on={reverse ? "on" : undefined}
          onClick={() => setReverse((v) => !v)}
        >
          {reverse ? "Reverse flow" : "Forward flow"}
        </button>
        <button
          className="ctl"
          data-on={active === "hub" ? "on" : undefined}
          onClick={() => setActive("hub")}
        >
          Hub focus
        </button>
      </div>
    </div>
  )
}

export default AnimatedNodeBeamDemo
