"use client"

import * as React from "react"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"

const TRAIL = [
  { label: "Workspace", href: "#" },
  { label: "Engineering", href: "#" },
  { label: "Platform", href: "#" },
  { label: "Billing service", href: "#" },
  { label: "Migrations", href: "#" },
  { label: "0042 add invoice index" },
]

export function BreadcrumbsDemo() {
  const [w, setW] = React.useState(440)
  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center", width: "100%" }}>
        <div style={{ width: w, maxWidth: "100%", border: "1px dashed rgba(237,237,240,.14)", borderRadius: 8, padding: "8px 6px" }}>
          <Breadcrumbs items={TRAIL} />
        </div>
        <input
          type="range"
          min={190}
          max={520}
          value={w}
          onChange={(e) => setW(Number(e.target.value))}
          aria-label="Container width"
          style={{ width: 200 }}
        />
      </div>
    </div>
  )
}

export default BreadcrumbsDemo
