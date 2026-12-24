"use client"

import { KeyboardShortcutsDialog } from "@/components/ui/keyboard-shortcuts-dialog"

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12, placeItems: "center" }}>
      <KeyboardShortcutsDialog />
      <p style={{ margin: 0, fontSize: 12.5, opacity: 0.6 }}>
        Press <kbd>?</kbd> anywhere — but not while typing in a field.
      </p>
    </div>
  )
}
