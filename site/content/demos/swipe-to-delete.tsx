"use client"

import * as React from "react"
import { SwipeToDelete } from "@/components/ui/swipe-to-delete"

interface SwipeRow {
  id: number
  subject: string
  meta: string
}

const SWIPE_SEED: SwipeRow[] = [
  { id: 1, subject: "Receipt from Vercel", meta: "2 days ago" },
  { id: 2, subject: "Your weekly digest", meta: "5 days ago" },
  { id: 3, subject: "Domain renewal notice", meta: "1 week ago" },
]

export function SwipeDemo() {
  const [rows, setRows] = React.useState<SwipeRow[]>(SWIPE_SEED)

  return (
    <div className="demo-center">
      <p style={{ margin: 0, fontSize: 12, color: "var(--muted, #8a8a96)" }}>
        Drag a row left, or Tab to its Delete button.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 9, width: "100%", maxWidth: 390 }}>
        {rows.map((row, idx) => (
          <SwipeToDelete
            key={row.id}
            onDelete={() => setRows((r) => r.filter((x) => x.id !== row.id))}
          >
            <span
              aria-hidden="true"
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                flex: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: idx === 0 ? "var(--accent-dim)" : "rgba(128,128,144,0.12)",
                color: idx === 0 ? "var(--accent)" : "var(--sw-muted, var(--muted, #8a8a96))",
              }}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3.2" width="12" height="9.6" rx="2" />
                <path d="m2.6 4.4 5.4 3.8 5.4-3.8" />
              </svg>
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, fontWeight: 580, color: "var(--sw-fg, inherit)" }}>
                {row.subject}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--sw-muted, var(--muted, #8a8a96))" }}>
                {row.meta}
              </p>
            </div>
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 2,
                color: "var(--sw-muted, var(--muted, #8a8a96))",
                opacity: 0.45,
                flex: "none",
              }}
            >
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.5 4.2 5.7 8l3.8 3.8" />
              </svg>
            </span>
          </SwipeToDelete>
        ))}
        {rows.length === 0 && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted, #8a8a96)", textAlign: "center", padding: "12px 0" }}>
            Inbox zero.
          </p>
        )}
      </div>

      {rows.length < SWIPE_SEED.length && (
        <button className="ctl" onClick={() => setRows(SWIPE_SEED)}>Reset list</button>
      )}
    </div>
  )
}

export default SwipeDemo
