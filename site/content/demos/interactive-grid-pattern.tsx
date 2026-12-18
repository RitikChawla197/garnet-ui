"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { InteractiveGridPattern } from "@/components/ui/interactive-grid-pattern"

export function InteractiveGridPatternDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <InteractiveGridPattern columns={full ? 18 : 11} rows={full ? 9 : 5}>
        <div
          style={{
            display: "inline-flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            padding: "8px 14px",
            borderRadius: 999,
            background: "color-mix(in srgb, var(--igp-shell) 86%, transparent)",
            boxShadow: "inset 0 0 0 1px rgba(128, 128, 144, 0.22)",
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 620, color: "var(--igp-fg)" }}>
            Hover &amp; click grid cells
          </span>
          <span style={{ fontSize: 11, color: "var(--igp-muted)" }}>
            Pure SVG radial proximity + ripple
          </span>
        </div>
      </InteractiveGridPattern>
    </div>
  )
}

export default InteractiveGridPatternDemo
