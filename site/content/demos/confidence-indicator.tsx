"use client"

import { ConfidenceIndicator } from "@/components/ui/confidence-indicator"

export function ConfidenceIndicatorDemo() {
  return (
    <div className="demo-center">
      <ConfidenceIndicator
        score={78}
        defaultExpanded
        factors={[
          { label: "3 verified internal runbooks matched", status: "good" },
          { label: "Cost projection extrapolated from 7d window", status: "warn" },
        ]}
      />
    </div>
  )
}

export default ConfidenceIndicatorDemo
