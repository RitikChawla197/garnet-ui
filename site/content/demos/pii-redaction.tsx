"use client"

import * as React from "react"
import { PiiRedaction } from "@/components/ui/pii-redaction"

export function PiiRedactionDemo() {
  const [canReveal, setCanReveal] = React.useState(true)
  return (
    <div className="demo-center">
      <PiiRedaction
        text="Ticket from {{email}} authenticated with token {{token}}."
        canReveal={canReveal}
        fields={{
          email: { label: "Email", category: "PII", value: "maya@northstar.co" },
          token: { label: "API Key", category: "KEY", value: "sk_live_98a7f2" },
        }}
      />
      <div>
        <button className="ctl" onClick={() => setCanReveal((v) => !v)}>
          {canReveal ? "Simulate read-only" : "Grant reveal role"}
        </button>
      </div>
    </div>
  )
}

export default PiiRedactionDemo
