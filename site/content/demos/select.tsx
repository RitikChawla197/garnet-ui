"use client"

import * as React from "react"
import { Select } from "@/components/ui/select"

const OPTIONS = [
  { value: "gb", label: "United Kingdom", group: "Frequent" },
  { value: "us", label: "United States", group: "Frequent" },
  { value: "in", label: "India", group: "Frequent" },
  { value: "de", label: "Germany", group: "All countries" },
  { value: "fr", label: "France", group: "All countries" },
  { value: "jp", label: "Japan", group: "All countries" },
  { value: "br", label: "Brazil", group: "All countries" },
  { value: "kp", label: "Not shippable", description: "No carrier coverage", disabled: true, group: "All countries" },
]

export function SelectDemo() {
  const [v, setV] = React.useState("gb")
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 260 }}>
        <Select options={OPTIONS} value={v} onValueChange={setV} aria-label="Country" />
      </div>
    </div>
  )
}

export default SelectDemo
