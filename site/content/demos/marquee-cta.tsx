"use client"

import * as React from "react"
import { MarqueeCta } from "@/components/ui/marquee-cta"

export function MarqueeCtaDemo() {
  const [clicks, setClicks] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 10, width: "100%" }}>
      <MarqueeCta
        label="Try it for Free"
        speed={22}
        size="clamp(26px, 5vw, 42px)"
        onClick={() => setClicks((n) => n + 1)}
      />
      <span style={{ fontSize: 11.5, color: "var(--dim)" }}>
        {clicks === 0 ? "The whole strip is the button" : `Clicked ${clicks}×`}
      </span>
    </div>
  )
}

export default MarqueeCtaDemo
