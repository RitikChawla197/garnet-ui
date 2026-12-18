"use client"

import { SessionHandoff } from "@/components/ui/session-handoff"

export function SessionHandoffDemo() {
  return (
    <div className="demo-center">
      <SessionHandoff
        reason="Enterprise customer requested a custom SLA cap override beyond policy limit."
        contextSummary={["Acme Corp", "4 turns", "SLA Tier 1"]}
        targetTeam="Billing Ops"
      />
    </div>
  )
}

export default SessionHandoffDemo
