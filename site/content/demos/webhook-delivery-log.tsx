"use client"

import * as React from "react"
import { WebhookLog, type WebhookDelivery } from "@/components/ui/webhook-delivery-log"

const INITIAL: WebhookDelivery[] = [
  {
    id: "d1",
    event: "invoice.paid",
    url: "https://api.acme.dev/hooks/stripe",
    status: 200,
    atLabel: "12:04:18",
    durationMs: 142,
    signatureVerified: true,
    attempts: [{ n: 1, status: 200, atLabel: "12:04:18" }],
    requestBody: '{\n  "type": "invoice.paid",\n  "amount": 4900\n}',
    responseBody: '{ "received": true }',
  },
  {
    id: "d2",
    event: "customer.created",
    url: "https://api.acme.dev/hooks/stripe",
    status: 500,
    atLabel: "11:58:02",
    durationMs: 3041,
    signatureVerified: true,
    attempts: [
      { n: 1, status: 500, atLabel: "11:58:02", error: "upstream timeout" },
      { n: 2, status: 500, atLabel: "11:58:32", delayLabel: "+30s" },
      { n: 3, status: 500, atLabel: "12:00:02", delayLabel: "+90s" },
    ],
    requestBody: '{\n  "type": "customer.created",\n  "id": "cus_9f2"\n}',
    responseBody: "Internal Server Error",
  },
  {
    id: "d3",
    event: "subscription.updated",
    url: "https://api.acme.dev/hooks/stripe",
    status: 401,
    atLabel: "11:42:55",
    durationMs: 88,
    signatureVerified: false,
    attempts: [{ n: 1, status: 401, atLabel: "11:42:55", error: "signature mismatch" }],
    responseBody: '{ "error": "invalid signature" }',
  },
  {
    id: "d4",
    event: "invoice.paid",
    url: "https://api.acme.dev/hooks/stripe",
    status: 200,
    atLabel: "11:30:11",
    durationMs: 119,
    signatureVerified: true,
    attempts: [{ n: 1, status: 200, atLabel: "11:30:11" }],
  },
]

export function WebhookDeliveryLogDemo() {
  const [rows, setRows] = React.useState(INITIAL)

  return (
    <div className="demo-center">
      <WebhookLog
        deliveries={rows}
        onReplay={async (id) => {
          await new Promise((r) => setTimeout(r, 700))
          setRows((rs) =>
            rs.map((r) =>
              r.id === id
                ? {
                    ...r,
                    status: 200,
                    signatureVerified: true,
                    attempts: [...(r.attempts ?? []), { n: (r.attempts?.length ?? 0) + 1, status: 200, atLabel: "now", delayLabel: "manual" }],
                  }
                : r,
            ),
          )
        }}
      />
    </div>
  )
}

export default WebhookDeliveryLogDemo
