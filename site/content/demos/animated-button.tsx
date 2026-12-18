"use client"

import * as React from "react"
import { AnimatedButton } from "@/components/ui/animated-button"

export function AnimatedButtonDemo() {
  const [busy, setBusy] = React.useState(false)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const triggerLoad = () => {
    window.clearTimeout(timerRef.current)
    setBusy(true)
    timerRef.current = window.setTimeout(() => setBusy(false), 1500)
  }

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <AnimatedButton variant="shimmer">Shimmer</AnimatedButton>
        <AnimatedButton variant="magnetic">Magnetic</AnimatedButton>
        <AnimatedButton variant="ripple">Ripple</AnimatedButton>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <AnimatedButton variant="gradient-border">Gradient border</AnimatedButton>
        <AnimatedButton
          variant="loading"
          loading={busy}
          loadingLabel="Deploying…"
          onClick={triggerLoad}
        >
          Morph loading
        </AnimatedButton>
      </div>
    </div>
  )
}

export default AnimatedButtonDemo
