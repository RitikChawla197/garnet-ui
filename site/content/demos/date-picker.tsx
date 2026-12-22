"use client"

import * as React from "react"
import { DatePicker } from "@/components/ui/date-picker"

export function DatePickerDemo() {
  const [d, setD] = React.useState<Date | null>(new Date(2026, 11, 25))
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 220 }}>
        <DatePicker
          value={d}
          onChange={setD}
          label="Ship date"
          min={new Date(2026, 0, 1)}
          max={new Date(2027, 11, 31)}
          isDisabled={(x) => x.getDay() === 0}
        />
      </div>
    </div>
  )
}

export default DatePickerDemo
