"use client"

import * as React from "react"
import { SegmentedControl } from "@/components/ui/segmented-control"

const VIEWS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year", disabled: true },
]

export function SegmentedControlDemo() {
  const [v, setV] = React.useState("week")
  return (
    <div className="demo-center">
      <SegmentedControl options={VIEWS} value={v} onValueChange={setV} aria-label="Range" />
    </div>
  )
}

export default SegmentedControlDemo
