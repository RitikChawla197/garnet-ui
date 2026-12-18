"use client"

import * as React from "react"
import { Marquee } from "@/components/ui/marquee"

const MARQUEE_TAGS = ["Next.js 16", "React 19", "Motion", "Zero Primitives", "MIT License", "TypeScript", "JSX Ready"]

export function MarqueeDemo() {
  const [reverse, setReverse] = React.useState(false)

  return (
    <div className="demo-center" style={{ gap: 14, width: "100%" }}>
      <Marquee speed={18} reverse={reverse} gap={10}>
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
      <button className="ctl" onClick={() => setReverse((r) => !r)}>
        Direction: {reverse ? "Right" : "Left"}
      </button>
    </div>
  )
}

export default MarqueeDemo
