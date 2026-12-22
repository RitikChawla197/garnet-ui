"use client"

import * as React from "react"
import { PromoCodeField } from "@/components/ui/promo-code-field"

const VALID: Record<string, string> = {
  GARNET20: "20% off",
  SHIPFREE: "Free shipping",
}

export function PromoCodeFieldDemo() {
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 300 }}>
        <PromoCodeField
          onApply={async (code) => {
            // Stands in for a network round trip, so the checking state is
            // visible rather than theoretical.
            await new Promise((r) => setTimeout(r, 750))
            const hit = VALID[code.toUpperCase()]
            return hit
              ? { ok: true, label: hit }
              : { ok: false, message: "That code isn't valid or has expired." }
          }}
        />
        <p style={{ margin: "8px 0 0", fontSize: 11, opacity: 0.45 }}>
          Try GARNET20 — anything else fails.
        </p>
      </div>
    </div>
  )
}

export default PromoCodeFieldDemo
