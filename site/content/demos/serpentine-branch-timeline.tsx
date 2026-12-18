"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { SerpentineBranchTimeline } from "@/components/ui/serpentine-branch-timeline"

export function SerpentineBranchTimelineDemo() {
  const full = useCanvasFullscreen()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const uid = React.useId().replace(/[^\w-]/g, "")
  const items = React.useMemo(
    () => [
      { id: `${uid}-tokens`, label: "Token Grid", meta: "2024" },
      { id: `${uid}-motion`, label: "Motion Rail", meta: "Q1" },
      { id: `${uid}-masks`, label: "SVG Masks", meta: "Q2" },
      { id: `${uid}-agent`, label: "Agent Loops", meta: "Q3" },
      { id: `${uid}-gates`, label: "Policy Gates", meta: "Q4" },
      { id: `${uid}-registry`, label: "Edge Sync", meta: "2026" },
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
          className="sticky top-0 z-10 flex items-center justify-center self-start [grid-area:1/1] px-4"
          style={{ height: h }}
        >
          <div
            className="w-full flex justify-center"
            style={full ? { transform: "scale(1.18)", transformOrigin: "center" } : undefined}
          >
            <SerpentineBranchTimeline items={items} containerRef={scrollRef} offset={48} />
          </div>
        </div>
        <div className="[grid-area:1/1] pointer-events-none" aria-hidden="true">
          {items.map((item) => (
            <div key={item.id} id={item.id} style={{ height: Math.round(h * 0.5) }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default SerpentineBranchTimelineDemo
