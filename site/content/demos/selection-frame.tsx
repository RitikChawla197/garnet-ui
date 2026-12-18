"use client"

import * as React from "react"
import { SelectionFrame } from "@/components/ui/selection-frame"

export function SelectionFrameDemo() {
  const [mode, setMode] = React.useState<"always" | "hover">("always")

  return (
    <div className="demo-center" style={{ gap: 20, width: "100%" }}>
      <div style={{ paddingTop: 14 }}>
        <SelectionFrame active={mode === "hover" ? "hover" : true} labelCorner="top-left">
          <div
            style={{
              width: 190,
              padding: "16px 16px 18px",
              borderRadius: 12,
              border: "1px solid var(--line)",
              background: "var(--surface)",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg)" }}>Tammy Park</div>
            <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 3 }}>@tamp</div>
          </div>
        </SelectionFrame>
      </div>
      <button className="ctl" onClick={() => setMode((m) => (m === "always" ? "hover" : "always"))}>
        {mode === "always" ? "Always on" : "On hover"}
      </button>
    </div>
  )
}

export default SelectionFrameDemo
