"use client"

import * as React from "react"
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select"

const OPTIONS: MultiSelectOption[] = [
  { value: "eng", label: "Engineering", description: "12 people", group: "Teams" },
  { value: "design", label: "Design", description: "5 people", group: "Teams" },
  { value: "research", label: "Research", description: "3 people", group: "Teams" },
  { value: "support", label: "Support", description: "8 people", group: "Teams" },
  { value: "priya", label: "Priya Raghavan", group: "People" },
  { value: "tomas", label: "Tomas Lindqvist", group: "People" },
  { value: "amara", label: "Amara Okafor", group: "People" },
  { value: "wei", label: "Wei Chen", group: "People", disabled: true },
]

export function MultiSelectDemo() {
  const [v, setV] = React.useState<string[]>(["design", "priya"])
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 290 }}>
        <MultiSelect options={OPTIONS} value={v} onChange={setV} max={5} aria-label="Share with" />
      </div>
    </div>
  )
}

export default MultiSelectDemo
