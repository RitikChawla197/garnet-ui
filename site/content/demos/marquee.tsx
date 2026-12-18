"use client"

import * as React from "react"
import { Marquee } from "@/components/ui/marquee"

const MARQUEE_TAGS = ["Next.js 16", "React 19", "Motion", "Zero Primitives", "MIT License", "TypeScript", "JSX Ready"]

export function MarqueeDemo() {
  const [reverse, setReverse] = React.useState(false)
  const [axis, setAxis] = React.useState<"horizontal" | "vertical">("horizontal")

  return (
    <div className="demo-center" style={{ gap: 14, width: "100%" }}>
      <Marquee
        speed={18}
        reverse={reverse}
        gap={10}
        orientation={axis}
        height={axis === "vertical" ? 132 : undefined}
      >
        {MARQUEE_TAGS.map((tag) => (
          <span
            key={tag}
            style={{
              padding: "6px 13px",
              borderRadius: 999,
              border: "1px solid var(--line)",
              background: "var(--surface)",
              color: "var(--fg)",
              fontSize: 12,
              fontWeight: 550,
              whiteSpace: "nowrap",
            }}
          >
            {tag}
          </span>
        ))}
      </Marquee>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" onClick={() => setAxis((a) => (a === "horizontal" ? "vertical" : "horizontal"))}>
          Axis: {axis === "horizontal" ? "Horizontal" : "Vertical"}
        </button>
        <button className="ctl" onClick={() => setReverse((r) => !r)}>
          {axis === "horizontal" ? (reverse ? "Right" : "Left") : reverse ? "Down" : "Up"}
        </button>
      </div>
    </div>
  )
}

export default MarqueeDemo
