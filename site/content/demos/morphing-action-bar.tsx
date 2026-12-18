"use client"

import * as React from "react"
import { MorphingActionBar, type ActionBarMode } from "@/components/ui/morphing-action-bar"

export function MorphingActionBarDemo() {
  const [mode, setMode] = React.useState<ActionBarMode>("idle")

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <MorphingActionBar mode={mode} onModeChange={setMode} progress={72} />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["idle", "progress", "input", "done"] as const).map((m) => (
          <button
            key={m}
            className="ctl"
            data-on={mode === m ? "on" : undefined}
            onClick={() => setMode(m)}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}

export default MorphingActionBarDemo
