"use client"

import * as React from "react"
import { SwitchToggle } from "@/components/ui/switch-toggle"

export function SwitchToggleDemo() {
  const [loading, setLoading] = React.useState(false)
  const timerRef = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const triggerSync = () => {
    window.clearTimeout(timerRef.current)
    setLoading(true)
    timerRef.current = window.setTimeout(() => setLoading(false), 1100)
  }

  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 320, display: "flex", flexDirection: "column", gap: 8 }}>
        <SwitchToggle label="Live routing" hint="Applies updates without reload" defaultChecked />
        <SwitchToggle
          label="Strict schema lock"
          hint={loading ? "Saving policy…" : "Click to test async loading"}
          defaultChecked={false}
          loading={loading}
          onCheckedChange={triggerSync}
        />
      </div>
    </div>
  )
}

export default SwitchToggleDemo
