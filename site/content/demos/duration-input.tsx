"use client"

import * as React from "react"
import { DurationInput } from "@/components/ui/duration-input"

export function DurationInputDemo() {
  const [m, setM] = React.useState<number | null>(90)
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 230 }}>
        <DurationInput value={m} onChange={setM} label="Session length" snap={15} max={480} />
      </div>
    </div>
  )
}

export default DurationInputDemo
