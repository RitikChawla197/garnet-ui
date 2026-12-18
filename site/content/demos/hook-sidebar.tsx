"use client"

import * as React from "react"
import { HookSidebar, type HookSidebarItem } from "@/components/ui/hook-sidebar"

const ITEMS: HookSidebarItem[] = [
  "Getting started",
  "Installation",
  "Theming",
  "Components",
  "Registry",
  "Changelog",
]

export default function Demo() {
  const [index, setIndex] = React.useState(2)

  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 300 }}>
      <HookSidebar items={ITEMS} label="Docs" value={index} onChange={setIndex} dashed />
      <p style={{ margin: 0, fontSize: 12, opacity: 0.6, fontFamily: "var(--mono, monospace)" }}>
        selected: {ITEMS[index] as string}
      </p>
    </div>
  )
}
