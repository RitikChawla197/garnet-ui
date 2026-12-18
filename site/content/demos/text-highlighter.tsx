"use client"

import * as React from "react"
import { TextHighlighter, type HighlighterVariant } from "@/components/ui/text-highlighter"

export function TextHighlighterDemo() {
  const [variant, setVariant] = React.useState<HighlighterVariant>("marker")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <p
        style={{
          margin: 0,
          fontSize: 15,
          lineHeight: 1.55,
          textAlign: "center",
          maxWidth: 320,
          color: "var(--muted, #8a8a96)",
        }}
      >
        Build{" "}
        <TextHighlighter key={`${variant}-${run}`} variant={variant}>
          faceted AI interfaces
        </TextHighlighter>{" "}
        you actually own.
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        {(["marker", "underline"] as const).map((v) => (
          <button
            key={v}
            className="ctl"
            data-on={variant === v ? "on" : undefined}
            onClick={() => {
              setVariant(v)
              setRun((r) => r + 1)
            }}
          >
            {v}
          </button>
        ))}
        <button className="ctl" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
      </div>
    </div>
  )
}

export default TextHighlighterDemo
