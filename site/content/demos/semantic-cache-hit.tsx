"use client"

import * as React from "react"
import { SemanticCacheHit } from "@/components/ui/semantic-cache-hit"

export function SemanticCacheHitDemo() {
  const [score, setScore] = React.useState(0.94)

  return (
    <div className="demo-center">
      <SemanticCacheHit
        similarity={score}
        savedMs={1840}
        savedTokens={1260}
        cachedPrompt="summarise the Q3 revenue report for the board"
        store="upstash · semantic"
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setScore(0.94)}>0.94 · hit</button>
        <button className="ctl" onClick={() => setScore(0.86)}>0.86 · hit</button>
        <button className="ctl" onClick={() => setScore(0.62)}>0.62 · miss</button>
      </div>
    </div>
  )
}

export default SemanticCacheHitDemo
