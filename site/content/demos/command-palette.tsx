"use client"

import { CommandPalette, type CommandItem } from "@/components/ui/command-palette"

const CMD_ITEMS: CommandItem[] = [
  { id: "new-key", label: "Create API token", group: "Actions", shortcut: "⌘T", hint: "Scoped key" },
  { id: "deploy", label: "Deploy preview", group: "Actions", shortcut: "⌘⇧D" },
  { id: "pricing", label: "Billing & Quota", group: "Pages", shortcut: "G B" },
  { id: "acme", label: "Workspace · Northstar", group: "Records", hint: "Enterprise" },
]

export function CommandPaletteDemo() {
  return (
    <div className="demo-center">
      <CommandPalette items={CMD_ITEMS} mode="inline" />
    </div>
  )
}

export default CommandPaletteDemo
