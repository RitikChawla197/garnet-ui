"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { TestimonialWall } from "@/components/ui/testimonial-wall"

const TESTIMONIALS = [
  { id: "1", author: "Maya Lin", role: "Staff Engineer", source: "X", verified: true, quote: "Dropped Tool Call and Approval Gate straight into our agent console." },
  { id: "2", author: "Devon Patel", role: "Founder", source: "GitHub", verified: true, quote: "Zero external primitives meant our bundle barely moved." },
  { id: "3", author: "Sora Takahashi", role: "Design Lead", source: "HN", verified: true, quote: "Light mode obsidian tokens looked right on the first try." },
  { id: "4", author: "Elena Costa", role: "DX Lead", source: "Discord", quote: "JS and TS support out of the box saved our docs team hours." },
]

export function TestimonialWallDemo() {
  const full = useCanvasFullscreen()
  const [mode, setMode] = React.useState<"marquee" | "vertical" | "grid">("marquee")

  return (
    <div className="demo-center" style={{ gap: 12 }}>
      {mode === "marquee" ? (
        <TestimonialWall items={TESTIMONIALS} variant="marquee" speed={24} />
      ) : mode === "vertical" ? (
        <div style={{ width: "100%", maxWidth: full ? 820 : 440 }}>
          <TestimonialWall items={TESTIMONIALS} variant="marquee" direction="vertical" height={full ? 420 : 186} speed={20} />
        </div>
      ) : (
        <div style={{ width: "100%", maxWidth: full ? 900 : 440 }}>
          <TestimonialWall items={TESTIMONIALS.slice(0, 2)} variant="grid" columns={2} />
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={mode === "marquee" ? "on" : undefined} onClick={() => setMode("marquee")}>
          Horizontal
        </button>
        <button className="ctl" data-on={mode === "vertical" ? "on" : undefined} onClick={() => setMode("vertical")}>
          Vertical
        </button>
        <button className="ctl" data-on={mode === "grid" ? "on" : undefined} onClick={() => setMode("grid")}>
          Grid
        </button>
      </div>
    </div>
  )
}

export default TestimonialWallDemo
