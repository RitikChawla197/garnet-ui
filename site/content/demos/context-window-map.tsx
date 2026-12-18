"use client"

import * as React from "react"
import { ContextWindowMap } from "@/components/ui/context-window-map"

const SCENARIOS = {
  Healthy: [
    { id: "sys", label: "System instructions", tokens: 1800 },
    { id: "tools", label: "Tool schemas", tokens: 3400 },
    { id: "rag", label: "Retrieved chunks", tokens: 12400 },
    { id: "hist", label: "Conversation", tokens: 9100 },
  ],
  "Long thread": [
    { id: "sys", label: "System instructions", tokens: 1800 },
    { id: "tools", label: "Tool schemas", tokens: 3400 },
    { id: "rag", label: "Retrieved chunks", tokens: 28600 },
    { id: "hist", label: "Conversation", tokens: 74200 },
  ],
  "Near limit": [
    { id: "sys", label: "System instructions", tokens: 1800 },
    { id: "tools", label: "Tool schemas", tokens: 9200 },
    { id: "rag", label: "Retrieved chunks", tokens: 41000 },
    { id: "hist", label: "Conversation", tokens: 71800 },
  ],
}

export function ContextWindowMapDemo() {
  const [key, setKey] = React.useState<keyof typeof SCENARIOS>("Healthy")

  return (
    <div className="demo-center">
      <ContextWindowMap segments={SCENARIOS[key]} maxTokens={128000} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        {(Object.keys(SCENARIOS) as (keyof typeof SCENARIOS)[]).map((k) => (
          <button key={k} className="ctl" data-on={k === key ? "on" : undefined} onClick={() => setKey(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  )
}

export default ContextWindowMapDemo
