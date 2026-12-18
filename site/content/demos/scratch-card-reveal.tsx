"use client"

import * as React from "react"
import { ScratchCardReveal } from "@/components/ui/scratch-card-reveal"

export function ScratchCardRevealDemo() {
  const [round, setRound] = React.useState(0)
  const [claimed, setClaimed] = React.useState(false)

  return (
    <div className="demo-center">
      <ScratchCardReveal
        key={round}
        coverLabel="Scratch to reveal"
        coverHint="early access code"
        brushSize={22}
        onReveal={() => setClaimed(true)}
      >
        <span style={{ display: "grid", gap: 6 }}>
          <span style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 20, letterSpacing: "0.1em" }}>
            FORMA-9X4K
          </span>
          <span style={{ fontSize: 11, color: "#9898a2" }}>Redeem before 1 March</span>
        </span>
      </ScratchCardReveal>

      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <button
          className="ctl"
          onClick={() => {
            setClaimed(false)
            setRound((r) => r + 1)
          }}
        >
          Reset foil
        </button>
        <span style={{ fontSize: 11, color: claimed ? "#3dd68c" : "#6e6e78" }}>
          {claimed ? "revealed" : "covered"}
        </span>
      </div>
    </div>
  )
}

export default ScratchCardRevealDemo
