"use client"

import * as React from "react"
import { TimePicker } from "@/components/ui/time-picker"

export function TimePickerDemo() {
  const [t, setT] = React.useState<number | null>(9 * 60 + 30)
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 190 }}>
        <TimePicker value={t} onChange={setT} label="Start" step={30} min={7 * 60} max={21 * 60} />
      </div>
    </div>
  )
}

export default TimePickerDemo
