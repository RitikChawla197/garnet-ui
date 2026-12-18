"use client"

import * as React from "react"
import { UndoToast } from "@/components/ui/undo-toast"

interface UndoRow {
  id: number
  name: string
}

const UNDO_SEED: UndoRow[] = [
  { id: 1, name: "Invoice 2381" },
  { id: 2, name: "Invoice 2382" },
  { id: 3, name: "Invoice 2383" },
]

export function UndoDemo() {
  const [rows, setRows] = React.useState<UndoRow[]>(UNDO_SEED)
  const [pending, setPending] = React.useState<UndoRow | null>(null)

  const remove = (row: UndoRow) => {
    setRows((r) => r.filter((x) => x.id !== row.id))
    setPending(row)
  }

  const undo = () => {
    if (!pending) return
    setRows((r) => [...r, pending].sort((x, y) => x.id - y.id))
    setPending(null)
  }

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 360 }}>
        {rows.map((row) => (
          <div
            key={row.id}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: 12, padding: "11px 13px", fontSize: 13.5, color: "var(--fg)",
              background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 11,
            }}
          >
            <span>{row.name}</span>
            <button className="ctl" onClick={() => remove(row)}>Delete</button>
          </div>
        ))}
        {rows.length === 0 && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Nothing left to delete.</p>
        )}
      </div>

      <UndoToast
        open={pending !== null}
        message={pending ? pending.name + " deleted" : ""}
        duration={5000}
        onUndo={undo}
        onTimeout={() => setPending(null)}
      />

      {rows.length < UNDO_SEED.length && (
        <button className="ctl" onClick={() => { setRows(UNDO_SEED); setPending(null) }}>
          Reset list
        </button>
      )}
    </div>
  )
}

export default UndoDemo
