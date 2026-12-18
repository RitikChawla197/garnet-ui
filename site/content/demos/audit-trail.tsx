"use client"

import { AuditTrail, type AuditEvent } from "@/components/ui/audit-trail"

const AUDIT_SEED: AuditEvent[] = [
  { id: "1", timestamp: "10:41:09", actor: "agent-04", actorType: "agent", action: "Read staging config", target: "env/staging.json", outcome: "allowed" },
  { id: "2", timestamp: "10:41:24", actor: "agent-04", actorType: "agent", action: "Export customer emails", target: "api.external.io/hook", outcome: "blocked" },
  { id: "3", timestamp: "10:42:02", actor: "maya@co", actorType: "human", action: "Escalate deploy request", target: "prod-eu-west", outcome: "escalated" },
]

export function AuditTrailDemo() {
  return (
    <div className="demo-center">
      <AuditTrail events={AUDIT_SEED} />
    </div>
  )
}

export default AuditTrailDemo
