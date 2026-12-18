"use client"

import * as React from "react"
import { TextAnimations } from "@/components/ui/text-animations"

export function TextAnimationsDemo() {
  const [variant, setVariant] = React.useState<"split" | "scramble" | "typewriter" | "shimmer">("split")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 16 }}>
      <div style={{ minHeight: 34, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 18 }}>
        <TextAnimations
          key={`${variant}-${run}`}
          text="Interface details nobody ships"
          variant={variant}
        />
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {(["split", "scramble", "typewriter", "shimmer"] as const).map((v) => (
          <button
            key={v}
            className="ctl"
            data-on={variant === v ? "on" : undefined}
            onClick={() => {
              setVariant(v)
              setRun((r) => r + 1)
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )
}

export default TextAnimationsDemo
