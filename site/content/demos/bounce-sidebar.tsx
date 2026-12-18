"use client"

import * as React from "react"
import { BounceSidebar, type BounceSidebarItem } from "@/components/ui/bounce-sidebar"

const ITEMS: BounceSidebarItem[] = [
  { label: "Workspace", heading: true },
  "Overview",
  "Activity",
  "Members",
  { label: "Billing", heading: true },
  "Plan",
  "Invoices",
  "Usage",
]

export default function Demo() {
  const [index, setIndex] = React.useState(1)
  const label = typeof ITEMS[index] === "string" ? (ITEMS[index] as string) : ""

  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 300 }}>
      <BounceSidebar items={ITEMS} value={index} onChange={setIndex} />
      <p style={{ margin: 0, fontSize: 12, opacity: 0.6, fontFamily: "var(--mono, monospace)" }}>
        selected: {label || "—"} (index {index})
      </p>
    </div>
  )
}
