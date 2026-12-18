"use client"

import { FeatureComparison } from "@/components/ui/feature-comparison"

const COMPARE_ROWS = [
  { id: "zero", feature: "Zero UI primitives", hint: "Single TSX + CSS pair", primary: true, competitor: false },
  { id: "jsx", feature: "JS & TS copy mode", primary: true, competitor: "partial" as const },
  { id: "themes", feature: "Dark & light themes", primary: true, competitor: true },
  { id: "gov", feature: "AI governance kit", primary: true, competitor: false },
]

export function FeatureComparisonDemo() {
  return (
    <div className="demo-center">
      <FeatureComparison
        productLabel="Garnet UI"
        productBadge="Open"
        competitorLabel="Typical kit"
        rows={COMPARE_ROWS}
      />
    </div>
  )
}

export default FeatureComparisonDemo
