"use client"

import * as React from "react"
import { ConfettiBurst } from "@/components/ui/confetti-burst"

export function ConfettiBurstDemo() {
  const [trigger, setTrigger] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <ConfettiBurst trigger={trigger} />
      <div style={{ display: "flex", gap: 6 }}>
        <button className="ctl" onClick={() => setTrigger((t) => t + 1)}>
          Trigger via prop
        </button>
      </div>
    </div>
  )
}

export default ConfettiBurstDemo
