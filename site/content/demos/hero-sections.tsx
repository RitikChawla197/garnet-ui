"use client"

import * as React from "react"
import { HeroSections } from "@/components/ui/hero-sections"

export function HeroSectionsDemo() {
  const [variant, setVariant] = React.useState<"centered" | "split">("split")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <HeroSections
        key={variant}
        variant={variant}
        eyebrow="Drop 14"
        title="Interfaces with physical craft"
        subtitle="Zero-primitive components built on motion and obsidian layering."
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={variant === "split" ? "on" : undefined} onClick={() => setVariant("split")}>
          Split
        </button>
        <button className="ctl" data-on={variant === "centered" ? "on" : undefined} onClick={() => setVariant("centered")}>
          Centered
        </button>
      </div>
    </div>
  )
}

export default HeroSectionsDemo
