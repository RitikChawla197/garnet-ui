"use client"

import * as React from "react"
import { QuantityStepper } from "@/components/ui/quantity-stepper"

export function QuantityStepperDemo() {
  const [qty, setQty] = React.useState(2)
  return (
    <div className="demo-center">
      <QuantityStepper
        value={qty}
        onValueChange={setQty}
        min={1}
        max={8}
        maxNotice="Only 8 left in stock."
        aria-label="Quantity"
      />
    </div>
  )
}

export default QuantityStepperDemo
