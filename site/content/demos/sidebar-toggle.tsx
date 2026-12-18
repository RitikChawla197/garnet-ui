"use client"

import * as React from "react"
import { SidebarToggle } from "@/components/ui/sidebar-toggle"

export function SidebarToggleDemo() {
  const [open, setOpen] = React.useState(true)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 16px",
          borderRadius: 14,
          background: "var(--surface)",
          border: "1px solid var(--line)",
        }}
      >
        <SidebarToggle open={open} onOpenChange={setOpen} size="lg" />
        <div style={{ minWidth: 120 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "var(--fg)" }}>
            {open ? "Sidebar expanded" : "Sidebar collapsed"}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 11.5, color: "var(--muted)" }}>
            Hover to preview direction
          </p>
        </div>
      </div>
    </div>
  )
}

export default SidebarToggleDemo
