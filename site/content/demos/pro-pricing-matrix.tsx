"use client"

import { ProPricingMatrix } from "@/components/ui/pro-pricing-matrix"

export function ProPricingMatrixDemo() {
  return (
    <div className="demo-center">
      <ProPricingMatrix
        tiers={[
          { id: "core", name: "Core", monthly: 19, annual: 15, features: ["104 components", "MIT license"] },
          { id: "team", name: "Team", monthly: 49, annual: 39, featured: true, features: ["Unlimited seats", "Design specs"] },
        ]}
      />
    </div>
  )
}

export default ProPricingMatrixDemo
