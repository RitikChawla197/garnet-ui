"use client"

import * as React from "react"
import { DraggableStickerCard } from "@/components/ui/draggable-sticker-card"

const CARDS = [
  { id: "a", title: "Tammy Park", sub: "@tamp", rotate: -5, z: 2 },
  { id: "b", title: "Add profile", sub: "Drag me", rotate: 4, z: 1 },
]

export function DraggableStickerCardDemo() {
  const [thrown, setThrown] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 12, width: "100%" }}>
      <div style={{ display: "flex", gap: 18, justifyContent: "center", padding: "6px 0" }}>
        {CARDS.map((c) => (
          <DraggableStickerCard
            key={c.id}
            range={70}
            rotate={c.rotate}
            z={c.z}
            onDragEnd={() => setThrown((n) => n + 1)}
          >
            <div
              style={{
                width: 128,
                padding: "13px 14px",
                borderRadius: 14,
                border: "1px solid var(--line)",
                background: "var(--surface)",
                boxShadow: "0 8px 22px -14px rgba(0,0,0,.6)",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg)" }}>{c.title}</div>
              <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>{c.sub}</div>
            </div>
          </DraggableStickerCard>
        ))}
      </div>
      <span style={{ fontSize: 11.5, color: "var(--dim)" }}>
        {thrown === 0 ? "Grab a card and throw it" : `Thrown ${thrown}×`}
      </span>
    </div>
  )
}

export default DraggableStickerCardDemo
