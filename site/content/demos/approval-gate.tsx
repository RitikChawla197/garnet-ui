"use client"

import * as React from "react"
import { ApprovalGate } from "@/components/ui/approval-gate"

export function ApprovalGateDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <ApprovalGate
        key={key}
        title="Run production schema migration"
        detail="ALTER TABLE sessions ADD COLUMN revoked_at;"
        actor="db-migrator"
        risk="high"
        timeoutSeconds={45}
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset gate</button>
      </div>
    </div>
  )
}

export default ApprovalGateDemo
