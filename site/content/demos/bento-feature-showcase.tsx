"use client"

import { BentoFeatureShowcase } from "@/components/ui/bento-feature-showcase"

export function BentoFeatureShowcaseDemo() {
  return (
    <div className="demo-center">
      <BentoFeatureShowcase
        cards={[
          {
            id: "b1",
            title: "Zero-dependency registry",
            description: "Copy components straight into your repository with no wrapper packages.",
            kind: "terminal",
            badge: "CLI",
            colSpan: 2,
          },
          {
            id: "b2",
            title: "Policy verification",
            description: "Deterministic schema & PII validation.",
            kind: "checks",
            badge: "Guard",
          },
          {
            id: "b3",
            title: "Edge dispatch",
            description: "Global regional latency breakdown.",
            kind: "metrics",
            badge: "P95",
          },
        ]}
      />
    </div>
  )
}

export default BentoFeatureShowcaseDemo
