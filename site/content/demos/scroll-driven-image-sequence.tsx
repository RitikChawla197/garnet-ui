"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { ScrollDrivenImageSequence } from "@/components/ui/scroll-driven-image-sequence"

export function ScrollDrivenImageSequenceDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollDrivenImageSequence height={full ? 460 : 196} frameCount={36} title="Hardware Explode" />
    </div>
  )
}

export default ScrollDrivenImageSequenceDemo
