"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { ScrollTextReveal } from "@/components/ui/scroll-text-reveal"

export function ScrollTextRevealDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollTextReveal height={full ? 260 : 172} />
    </div>
  )
}

export default ScrollTextRevealDemo
