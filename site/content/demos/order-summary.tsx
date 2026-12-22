"use client"

import * as React from "react"
import { OrderSummary } from "@/components/ui/order-summary"

const LINES = [
  { id: "a", name: "Aperture Desk Lamp", meta: "Brass / warm white", qty: 1, unitPrice: 148 },
  { id: "b", name: "Linen Cable Sleeve", meta: "1.2 m", qty: 2, unitPrice: 19 },
]

export function OrderSummaryDemo() {
  return (
    <div className="demo-center">
      <OrderSummary
        lines={LINES}
        currency="USD"
        discount={{ label: "GARNET20", amount: 37.2 }}
        shipping="free"
        taxRate={0.0825}
        collapsible
        footnote="Taxes are estimated until an address is entered."
      />
    </div>
  )
}

export default OrderSummaryDemo
