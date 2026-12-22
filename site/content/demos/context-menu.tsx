"use client"

import * as React from "react"
import { ContextMenu, type MenuItem } from "@/components/ui/context-menu"

export function ContextMenuDemo() {
  const [last, setLast] = React.useState<string | null>(null)

  const ITEMS: MenuItem[] = [
    { id: "open", label: "Open", shortcut: "↵", onSelect: () => setLast("Open") },
    { id: "rename", label: "Rename", shortcut: "F2", onSelect: () => setLast("Rename") },
    { id: "s1", separator: true },
    {
      id: "share",
      label: "Share",
      items: [
        { id: "link", label: "Copy link", onSelect: () => setLast("Copy link") },
        { id: "email", label: "Email", onSelect: () => setLast("Email") },
        { id: "embed", label: "Embed", disabled: true },
      ],
    },
    { id: "dup", label: "Duplicate", shortcut: "⌘D", onSelect: () => setLast("Duplicate") },
    { id: "s2", separator: true },
    { id: "del", label: "Delete", shortcut: "⌫", danger: true, onSelect: () => setLast("Delete") },
  ]

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
        <ContextMenu items={ITEMS}>
          <div
            style={{
              display: "grid",
              placeItems: "center",
              width: 260,
              height: 110,
              border: "1px dashed rgba(237,237,240,.18)",
              borderRadius: 10,
              fontSize: 12.5,
              opacity: 0.7,
            }}
          >
            Right-click here
          </div>
        </ContextMenu>
        <p style={{ margin: 0, fontSize: 11, opacity: 0.45 }}>
          {last ? `Chose: ${last}` : "Nothing chosen yet"}
        </p>
      </div>
    </div>
  )
}

export default ContextMenuDemo
