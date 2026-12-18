"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { ScrollVelocitySkew } from "@/components/ui/scroll-velocity-skew"

export function ScrollVelocitySkewDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollVelocitySkew
        height={full ? 440 : 178}
        items={[
          { id: "v1", tag: "0.2s", title: "Velocity Coupling", detail: "useVelocity tracks scroll speed in px/s." },
          { id: "v2", tag: "±4.5°", title: "Clamped Spring Skew", detail: "Damped spring settles cleanly back to 0deg." },
          { id: "v3", tag: "GPU", title: "Composite Transform", detail: "Zero layout shifts during rapid wheel flicks." },
          { id: "v4", tag: "A11y", title: "Reduced-Motion Lock", detail: "Disables skew transforms automatically." },
        ]}
      />
    </div>
  )
}

export default ScrollVelocitySkewDemo
