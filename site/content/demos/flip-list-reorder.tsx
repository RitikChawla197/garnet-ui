"use client"

import { FlipListReorder } from "@/components/ui/flip-list-reorder"

export function FlipListReorderDemo() {
  return (
    <div className="demo-center">
      <FlipListReorder
        items={[
          { id: "m1", label: "Hydrogen Pro", group: "Reasoning", score: 98.4, latencyMs: 410, status: "healthy" },
          { id: "m2", label: "Flash Router", group: "Fast", score: 92.8, latencyMs: 84, status: "healthy" },
          { id: "m3", label: "Carbon Mini", group: "Fast", score: 89.5, latencyMs: 62, status: "idle" },
          { id: "m4", label: "Audit Verifier", group: "Reasoning", score: 96.1, latencyMs: 235, status: "degraded" },
        ]}
      />
    </div>
  )
}

export default FlipListReorderDemo
