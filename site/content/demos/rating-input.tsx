"use client"

import * as React from "react"
import { RatingInput } from "@/components/ui/rating-input"

export function RatingInputDemo() {
  const [v, setV] = React.useState(3.5)
  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
        <RatingInput value={v} onChange={setV} step={0.5} caption={v ? v.toFixed(1) : "Not rated"} />
        <RatingInput value={4.3} readOnly step={0.1} size={16} caption="4.3 · 1,284 reviews" />
      </div>
    </div>
  )
}

export default RatingInputDemo
