"use client"

import { DropdownMenu } from "@/components/ui/dropdown-menu"

export function DropdownMenuDemo() {
  return (
    <div className="demo-center">
      <DropdownMenu
        defaultOpen
        triggerLabel="Workspace menu"
        items={[
          { id: "run", label: "Run check", shortcut: "⌘R" },
          { id: "auto", label: "Auto-sync", type: "checkbox", checked: true },
          {
            id: "export",
            label: "Export",
            type: "submenu",
            children: [
              { id: "json", label: "JSON", shortcut: "⌘J" },
              { id: "csv", label: "CSV", shortcut: "⌘E" },
            ],
          },
          { id: "rev", label: "Revoke key", danger: true },
        ]}
      />
    </div>
  )
}

export default DropdownMenuDemo
