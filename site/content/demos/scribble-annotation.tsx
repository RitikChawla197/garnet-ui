"use client"

import * as React from "react"
import { ScribbleAnnotation, type ScribbleShape } from "@/components/ui/scribble-annotation"

const SHAPES: ScribbleShape[] = ["circle", "underline", "strike", "box", "arrow"]

export default function Demo() {
  const [n, setN] = React.useState(0)
  return (
    <div style={{ display: "grid", gap: 26 }}>
      <p style={{ margin: 0, fontSize: 26, lineHeight: 1.6, letterSpacing: "-0.02em", maxWidth: 520 }}>
        Get early{" "}
        <ScribbleAnnotation key={`a${n}`} shape="circle" trigger="mount">
          Access
        </ScribbleAnnotation>{" "}
        to the thing that{" "}
        <ScribbleAnnotation key={`b${n}`} shape="underline" trigger="mount" delay={0.9}>
          actually ships
        </ScribbleAnnotation>
        .
      </p>

      <div style={{ display: "flex", gap: 30, flexWrap: "wrap", alignItems: "center", fontSize: 15, paddingBottom: 18 }}>
        {SHAPES.map((s, i) => (
          <ScribbleAnnotation key={`${s}${n}`} shape={s} trigger="mount" delay={0.2 + i * 0.25}>
            {s}
          </ScribbleAnnotation>
        ))}
      </div>

      <button
        onClick={() => setN((v) => v + 1)}
        style={{
          justifySelf: "start", padding: "6px 14px", borderRadius: 999,
          border: "1px solid currentColor", background: "transparent", color: "inherit",
          font: "inherit", fontSize: 12, opacity: 0.7, cursor: "pointer",
        }}
      >
        Redraw
      </button>
    </div>
  )
}
