"use client"

import * as React from "react"
import { UndoToast } from "@/components/ui/undo-toast"
import { HoldToDelete } from "@/components/ui/hold-to-delete"

export function HoldDemo() {
  const [deleted, setDeleted] = React.useState(false)
  const [toast, setToast] = React.useState(false)

  return (
    <div className="demo-center">
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 16, padding: "14px 16px", width: "100%", maxWidth: 380,
          background: "var(--surface)",
          border: "1px solid color-mix(in srgb, #ef4444 26%, var(--line))",
          borderRadius: 12,
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: "var(--fg)" }}>
            {deleted ? "Workspace deleted" : "acme-production"}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--muted)" }}>
            {deleted ? "Undo while the window is open" : "14 members \u00b7 2.1 GB"}
          </p>
        </div>
        {deleted ? (
          <button className="ctl" onClick={() => { setDeleted(false); setToast(false) }}>Reset</button>
        ) : (
          <HoldToDelete
            duration={1400}
            onComplete={() => { setDeleted(true); setToast(true) }}
          >
            Hold to delete
          </HoldToDelete>
        )}
      </div>

      <UndoToast
        open={toast}
        message="acme-production deleted"
        duration={6000}
        onUndo={() => { setDeleted(false); setToast(false) }}
        onTimeout={() => setToast(false)}
      />
    </div>
  )
}

export default HoldDemo
