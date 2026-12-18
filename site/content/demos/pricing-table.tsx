"use client"

import { PricingTable } from "@/components/ui/pricing-table"

const PRICING_TIERS = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Side projects",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: ["All core primitives", "MIT license"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Production teams",
    monthlyPrice: 29,
    yearlyPrice: 23,
    badge: "Popular",
    highlighted: true,
    features: ["Governance & FinOps", "Priority support"],
  },
]

export function PricingTableDemo() {
  return (
    <div className="demo-center">
      <PricingTable tiers={PRICING_TIERS} />
    </div>
  )
}

export default PricingTableDemo
