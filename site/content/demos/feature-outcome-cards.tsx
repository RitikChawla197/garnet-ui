"use client"

import * as React from "react"
import { FeatureOutcomeCards, type FeatureOutcomeVariant } from "@/components/ui/feature-outcome-cards"

export function FeatureOutcomeCardsDemo() {
  const [variant, setVariant] = React.useState<FeatureOutcomeVariant>("outcome")
  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <FeatureOutcomeCards
        variant={variant}
        columns={2}
        items={
          variant === "outcome"
            ? [
                {
                  id: "sales",
                  badge: "Sales",
                  title: "Automated Lead Gen",
                  description: "Qualify inbound leads and book meetings automatically.",
                  metric: "3x conversion rate",
                },
                {
                  id: "ops",
                  badge: "Operations",
                  title: "Process Automation",
                  description: "Orchestrate document intake and cross-system sync.",
                  metric: "60% time saved",
                },
              ]
            : [
                {
                  id: "goal",
                  title: "Goal-Oriented Agents",
                  description: "Autonomous planning with strict runtime constraints.",
                },
                {
                  id: "sec",
                  title: "Enterprise Security",
                  description: "Scoped tool permissions and immutable trace logs.",
                },
              ]
        }
      />
      <div style={{ display: "flex", gap: 6 }}>
        <button
          className="ctl"
          data-on={variant === "outcome" ? "on" : undefined}
          onClick={() => setVariant("outcome")}
        >
          Use Cases
        </button>
        <button
          className="ctl"
          data-on={variant === "capability" ? "on" : undefined}
          onClick={() => setVariant("capability")}
        >
          Capabilities
        </button>
      </div>
    </div>
  )
}

export default FeatureOutcomeCardsDemo
