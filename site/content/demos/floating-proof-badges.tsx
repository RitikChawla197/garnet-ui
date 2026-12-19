"use client"

import * as React from "react"
import { FloatingProofBadges, type ProofBadge } from "@/components/ui/floating-proof-badges"

const BADGES: ProofBadge[] = [
  { id: "b1", value: "33", icon: "heart", x: 4, y: 14, scale: 1.05 },
  { id: "b2", value: "9", icon: "person", x: 78, y: 7 },
  { id: "b3", value: "99", icon: "comment", x: 86, y: 46, scale: 0.95 },
  { id: "b4", value: "91K", icon: "heart", x: 1, y: 62, scale: 1.1 },
  { id: "b5", value: "4.9", icon: "star", x: 64, y: 80, scale: 0.9 },
]

export default function Demo() {
  return (
    <div style={{ maxWidth: 440, margin: "0 auto", padding: "26px 34px" }}>
      <FloatingProofBadges badges={BADGES}>
        <div
          style={{
            display: "grid",
            placeItems: "center",
            aspectRatio: "4 / 3",
            borderRadius: 16,
            background:
              "radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--accent, #c01c3c) 22%, transparent), transparent 70%), #17171a",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
            color: "#9a9aa6",
            fontSize: 12,
          }}
        >
          your hero subject
        </div>
      </FloatingProofBadges>
    </div>
  )
}
