"use client"

import { Dock } from "@/components/ui/dock"
import { AngledMediaWall } from "@/components/ui/angled-media-wall"

export function AngledMediaWallDemo() {
  return (
    <div className="demo-center">
      <AngledMediaWall
        eyebrow="Component Archive"
        title="Garnet UI Primitives"
        tiles={[
          { id: "w1", title: "Animated Globe", tag: "WebGL", accent: "#e11d48" },
          { id: "w2", title: "Branch Tracker", tag: "HUD", accent: "#38bdf8" },
          { id: "w3", title: "Tool Call", tag: "AI Kit", accent: "#3fb98a" },
          { id: "w4", title: "Diff Proposal", tag: "Agent", accent: "#a78bfa" },
          { id: "w5", title: "Border Beam", tag: "Motion", accent: "#f59e0b" },
          { id: "w6", title: "Approval Gate", tag: "Policy", accent: "#e11d48" },
          { id: "w7", title: "Dock", tag: "Spring", accent: "#38bdf8" },
          { id: "w8", title: "Token Meter", tag: "Telemetry", accent: "#3fb98a" },
          { id: "w9", title: "Spine Graph", tag: "Bezier", accent: "#a78bfa" },
        ]}
      />
    </div>
  )
}

export default AngledMediaWallDemo
