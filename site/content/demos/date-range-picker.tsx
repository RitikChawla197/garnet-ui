"use client"

import * as React from "react"
import { DateRangePicker } from "@/components/ui/date-range-picker"

export function DateRangePickerDemo() {
  const [variant, setVariant] = React.useState<"dual" | "single">("dual")

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <DateRangePicker variant={variant} mode="inline" />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={variant === "dual" ? "on" : undefined} onClick={() => setVariant("dual")}>
          Dual range
        </button>
        <button className="ctl" data-on={variant === "single" ? "on" : undefined} onClick={() => setVariant("single")}>
          Single month
        </button>
      </div>
    </div>
  )
}

export default DateRangePickerDemo
