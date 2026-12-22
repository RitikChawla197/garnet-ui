"use client"

import * as React from "react"
import { ShortcutRecorder } from "@/components/ui/shortcut-recorder"

const TAKEN = {
  "Mod+K": "Command palette",
  "Mod+S": "Save",
  "Mod+Shift+P": "Run task",
}

export function ShortcutRecorderDemo() {
  const [combo, setCombo] = React.useState<string | null>("Mod+Shift+L")
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 260 }}>
        <ShortcutRecorder value={combo} onChange={setCombo} taken={TAKEN} label="Toggle sidebar" />
      </div>
    </div>
  )
}

export default ShortcutRecorderDemo
