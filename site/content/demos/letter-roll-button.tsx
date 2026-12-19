"use client"

import * as React from "react"
import { LetterRollButton } from "@/components/ui/letter-roll-button"

export default function Demo() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div style={{ display: "grid", gap: 18, justifyItems: "start" }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <LetterRollButton onClick={() => setClicks((c) => c + 1)}>Book A Call</LetterRollButton>
        <LetterRollButton variant="outline" onClick={() => setClicks((c) => c + 1)}>
          Our Work
        </LetterRollButton>
        <LetterRollButton variant="ghost" size="sm" onClick={() => setClicks((c) => c + 1)}>
          Read more
        </LetterRollButton>
      </div>
      <LetterRollButton size="lg" stagger={32} onClick={() => setClicks((c) => c + 1)}>
        Slower stagger
      </LetterRollButton>
      <p style={{ margin: 0, fontSize: 12, opacity: 0.6, fontFamily: "var(--mono, monospace)" }}>
        hover to roll · clicks: {clicks}
      </p>
    </div>
  )
}
