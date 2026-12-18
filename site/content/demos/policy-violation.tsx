"use client"

import * as React from "react"
import { PolicyViolation } from "@/components/ui/policy-violation"

export function PolicyViolationDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <PolicyViolation
        key={key}
        ruleId="POL-204"
        policyName="External Egress Guard"
        reason="Output contained unmasked customer records targeting an external host."
        severity="blocked"
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset banner</button>
      </div>
    </div>
  )
}

export default PolicyViolationDemo
