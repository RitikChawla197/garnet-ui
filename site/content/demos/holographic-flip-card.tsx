"use client"

import * as React from "react"
import { HolographicFlipCard } from "@/components/ui/holographic-flip-card"

export function HolographicFlipCardDemo() {
  const [flipped, setFlipped] = React.useState(false)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <HolographicFlipCard flipped={flipped} onFlipChange={setFlipped} />
    </div>
  )
}

export default HolographicFlipCardDemo
