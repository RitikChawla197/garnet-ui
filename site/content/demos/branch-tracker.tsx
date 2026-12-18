"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { BranchTracker } from "@/components/ui/branch-tracker"

export function BranchTrackerDemo() {
  const full = useCanvasFullscreen()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const uid = React.useId().replace(/[^\w-]/g, "")
  const items = React.useMemo(
    () => [
      { id: `${uid}-origin`, label: "Origin", depth: 0 },
      { id: `${uid}-tokens`, label: "Design Tokens", depth: 1 },
      { id: `${uid}-springs`, label: "Spring Physics", depth: 1 },
      { id: `${uid}-runtime`, label: "Core Runtime", depth: 0 },
      { id: `${uid}-gates`, label: "Policy Gates", depth: 1 },
      { id: `${uid}-audit`, label: "Edge Audit", depth: 2 },
    ],
    [uid],
  )
  const h = full ? 440 : 226

  return (
    <div
      ref={scrollRef}
      className="w-full overflow-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      style={{ height: h }}
    >
      <div className="grid">
        <div
          className="sticky top-0 z-10 flex items-center justify-center self-start [grid-area:1/1]"
          style={{ height: h }}
        >
          <div style={full ? { transform: "scale(1.18)", transformOrigin: "center" } : undefined}>
            <BranchTracker items={items} containerRef={scrollRef} offset={48} />
          </div>
        </div>
        <div className="[grid-area:1/1] pointer-events-none" aria-hidden="true">
          {items.map((item) => (
            <div key={item.id} id={item.id} style={{ height: Math.round(h * 0.48) }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default BranchTrackerDemo
