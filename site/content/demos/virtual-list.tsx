"use client"

import * as React from "react"
import { VirtualList, type VirtualListHandle } from "@/components/ui/virtual-list"

const ROWS = Array.from({ length: 9000 }, (_, i) => ({
  id: i,
  name: `Record ${String(i + 1).padStart(4, "0")}`,
  size: `${((i * 37) % 900) + 12} KB`,
}))

export function VirtualListDemo() {
  const ref = React.useRef<VirtualListHandle>(null)
  const [mounted, setMounted] = React.useState(0)

  React.useEffect(() => {
    const t = window.setInterval(() => {
      setMounted(document.querySelectorAll(".rg-vl__row").length)
    }, 400)
    return () => window.clearInterval(t)
  }, [])

  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 330, display: "flex", flexDirection: "column", gap: 8 }}>
        <VirtualList
          ref={ref}
          items={ROWS}
          itemHeight={34}
          height={190}
          aria-label="Records"
          renderItem={(r) => (
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%", padding: "0 12px", fontSize: 12.5 }}>
              <span>{r.name}</span>
              <span style={{ opacity: 0.45, fontSize: 11 }}>{r.size}</span>
            </div>
          )}
        />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            type="button"
            onClick={() => ref.current?.scrollToIndex(5000, "center")}
            style={{ fontSize: 11, padding: "4px 9px", borderRadius: 6, border: "1px solid rgba(237,237,240,.14)", background: "transparent", color: "inherit", cursor: "pointer" }}
          >
            Jump to 5000
          </button>
          <span style={{ fontSize: 11, opacity: 0.45 }}>
            9,000 rows · {mounted} in the DOM
          </span>
        </div>
      </div>
    </div>
  )
}

export default VirtualListDemo
