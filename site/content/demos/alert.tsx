"use client"

import * as React from "react"
import { Alert } from "@/components/ui/alert"

export function AlertDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 9, width: "100%", maxWidth: 400 }}>
        <Alert tone="success" title="Deploy finished" dismissible>
          <p>Build 4821 is live on production.</p>
        </Alert>
        <Alert tone="warning" title="Certificate expires in 6 days" action={<button type="button">Renew now</button>}>
          <p>api.acme.com will stop accepting requests once it lapses.</p>
        </Alert>
        <Alert tone="danger" title="Payment failed">
          <p>The card ending 4417 was declined.</p>
        </Alert>
      </div>
    </div>
  )
}

export default AlertDemo
