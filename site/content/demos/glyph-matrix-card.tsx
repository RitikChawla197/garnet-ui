"use client"

import * as React from "react"
import { GlyphMatrixCard } from "@/components/ui/glyph-matrix-card"

export function GlyphMatrixCardDemo() {
  const [mode, setMode] = React.useState<"glyphs" | "pixels" | "binary">("glyphs")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <GlyphMatrixCard mode={mode} label="GARNET_VAULT" sublabel="Hover or click" />
      <div style={{ display: "flex", gap: 6 }}>
        {(["glyphs", "pixels", "binary"] as const).map((m) => (
          <button
            key={m}
            className="ctl"
            data-on={mode === m ? "on" : undefined}
            onClick={() => setMode(m)}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}

export default GlyphMatrixCardDemo
