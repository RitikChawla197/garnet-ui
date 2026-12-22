"use client"

import * as React from "react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export function RadioGroupDemo() {
  const [v, setV] = React.useState("express")
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 330 }}>
        <RadioGroup value={v} onValueChange={setV} variant="card" aria-label="Delivery speed">
          <RadioGroupItem value="standard" label="Standard" description="4–6 business days" meta="Free" />
          <RadioGroupItem value="express" label="Express" description="2 business days" meta="£6.00" />
          <RadioGroupItem value="next" label="Next day" description="Order before 6pm" meta="£12.00" />
        </RadioGroup>
      </div>
    </div>
  )
}

export default RadioGroupDemo
