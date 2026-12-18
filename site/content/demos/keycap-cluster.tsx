"use client"

import * as React from "react"
import { KeycapCluster } from "@/components/ui/keycap-cluster"

export function KeycapClusterDemo() {
  const [fired, setFired] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <KeycapCluster keys={["shift", "alt", "C"]} size="lg" />
      <KeycapCluster keys={["shift", "alt", "K"]} live onTrigger={() => setFired((n) => n + 1)} />
      <span style={{ fontSize: 11.5, color: "var(--dim)" }}>
        {fired === 0 ? "Hold ⇧⌥K anywhere on the page" : `Triggered ${fired}×`}
      </span>
    </div>
  )
}

export default KeycapClusterDemo
