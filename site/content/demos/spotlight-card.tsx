"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { SpotlightCard } from "@/components/ui/spotlight-card"

export function SpotlightCardDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: full ? 680 : 340 }}>
        <SpotlightCard>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 650, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--sc-accent, var(--accent))" }}>
              Cursor tilt
            </span>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 640, color: "var(--sc-fg)" }}>
              Zero-primitive surface
            </h4>
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: "var(--sc-muted)" }}>
              Move your cursor across this card to steer the radial glow and spring 3D perspective.
            </p>
          </div>
        </SpotlightCard>
      </div>
    </div>
  )
}

export default SpotlightCardDemo
