"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { MagnifierLensCard } from "@/components/ui/magnifier-lens-card"

export function MagnifierLensCardDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <MagnifierLensCard zoomFactor={1.65} lensSize={full ? 164 : 106}>
        <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11, fontWeight: 650, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--mlc-accent)" }}>
              Trace #8841
            </span>
            <span style={{ fontFamily: "var(--mono, monospace)", fontSize: 11, color: "var(--mlc-muted)" }}>
              99.4% confidence
            </span>
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 620, color: "var(--mlc-fg)" }}>
            Inspect micro-details with optical zoom
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <div style={{ padding: "7px 9px", borderRadius: 10, background: "var(--mlc-recess)" }}>
              <div style={{ fontSize: 10, color: "var(--mlc-muted)" }}>TTFT</div>
              <div style={{ fontFamily: "var(--mono, monospace)", fontSize: 12, fontWeight: 620 }}>142ms</div>
            </div>
            <div style={{ padding: "7px 9px", borderRadius: 10, background: "var(--mlc-recess)" }}>
              <div style={{ fontSize: 10, color: "var(--mlc-muted)" }}>Guardrail</div>
              <div style={{ fontFamily: "var(--mono, monospace)", fontSize: 12, fontWeight: 620 }}>0 leaks</div>
            </div>
          </div>
        </div>
      </MagnifierLensCard>
    </div>
  )
}

export default MagnifierLensCardDemo
