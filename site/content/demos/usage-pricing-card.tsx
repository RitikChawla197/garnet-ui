"use client"

import { UsagePricingCard } from "@/components/ui/usage-pricing-card"

export function UsagePricingCardDemo() {
  return (
    <div className="demo-center">
      <UsagePricingCard defaultSeats={3} />
    </div>
  )
}

export default UsagePricingCardDemo
