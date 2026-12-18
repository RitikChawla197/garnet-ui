"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { MilestoneBeamTimeline } from "@/components/ui/milestone-beam-timeline"

export function MilestoneBeamTimelineDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <MilestoneBeamTimeline height={full ? 280 : 196} />
    </div>
  )
}

export default MilestoneBeamTimelineDemo
