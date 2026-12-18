"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { ParallaxLayers } from "@/components/ui/parallax-layers"

export function ParallaxLayersDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ParallaxLayers height={full ? 460 : 196} />
    </div>
  )
}

export default ParallaxLayersDemo
