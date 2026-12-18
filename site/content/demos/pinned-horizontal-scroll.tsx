"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { PinnedHorizontalScroll } from "@/components/ui/pinned-horizontal-scroll"

export function PinnedHorizontalScrollDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <PinnedHorizontalScroll
        height={full ? 440 : 214}
        items={[
          { id: "p1", step: "01", badge: "Capture", title: "Prompt Intent", subtitle: "Parse constraints and workspace context." },
          { id: "p2", step: "02", badge: "Route", title: "Tool Selection", subtitle: "Match typed actions to safe primitives." },
          { id: "p3", step: "03", badge: "Guard", title: "Policy Check", subtitle: "Inspect arguments before side effects." },
          { id: "p4", step: "04", badge: "Commit", title: "Live Output", subtitle: "Stream verified results back to the UI." },
        ]}
      />
    </div>
  )
}

export default PinnedHorizontalScrollDemo
