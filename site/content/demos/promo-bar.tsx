"use client"

import * as React from "react"
import { PromoBar } from "@/components/ui/promo-bar"

export default function Demo() {
  const [n, setN] = React.useState(0)
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ borderRadius: 12, overflow: "hidden" }}>
        <PromoBar
          key={`a${n}`}
          tag="New"
          message="Try Garnet 14 days for free, no credit card required"
          ctaLabel="Start trial"
          onCta={() => {}}
        />
      </div>
      <div style={{ borderRadius: 12, overflow: "hidden" }}>
        <PromoBar key={`b${n}`} tone="contrast" message="Shipping v2.1 — the AI copilot is live" ctaLabel="Read the notes" onCta={() => {}} />
      </div>
      <button
        onClick={() => setN((v) => v + 1)}
        style={{
          justifySelf: "start",
          padding: "6px 14px",
          borderRadius: 999,
          border: "1px solid currentColor",
          background: "transparent",
          color: "inherit",
          font: "inherit",
          fontSize: 12,
          opacity: 0.7,
          cursor: "pointer",
        }}
      >
        Bring both back
      </button>
    </div>
  )
}
