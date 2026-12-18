"use client"

import * as React from "react"
import { AuroraBeams } from "@/components/ui/aurora-beams"

export function AuroraBeamsDemo() {
  const [intensity, setIntensity] = React.useState<"vivid" | "calm">("vivid")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AuroraBeams intensity={intensity} />
      <div style={{ display: "flex", gap: 6 }}>
        {(["vivid", "calm"] as const).map((lvl) => (
          <button
            key={lvl}
            className="ctl"
            data-on={intensity === lvl ? "on" : undefined}
            onClick={() => setIntensity(lvl)}
          >
            {lvl}
          </button>
        ))}
      </div>
    </div>
  )
}

export default AuroraBeamsDemo
