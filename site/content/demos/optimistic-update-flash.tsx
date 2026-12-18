"use client"

import * as React from "react"
import { OptimisticUpdateFlash } from "@/components/ui/optimistic-update-flash"

export function OptimisticUpdateFlashDemo() {
  const [failNext, setFailNext] = React.useState(false)
  const failRef = React.useRef(failNext)
  failRef.current = failNext

  const handleCommit = React.useCallback(async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 420))
    if (failRef.current) {
      throw new Error("Simulated write failure")
    }
  }, [])

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <OptimisticUpdateFlash
        items={[
          { id: "pii", title: "Strict PII redaction", detail: "Scrub tokens before dispatch", enabled: true },
          { id: "cache", title: "Semantic prompt cache", detail: "Reuse verified tool outputs", enabled: false },
        ]}
        onCommit={handleCommit}
      />
      <button
        className="ctl"
        data-on={failNext ? "on" : undefined}
        onClick={() => setFailNext((v) => !v)}
      >
        {failNext ? "Failure mode: On (will roll back)" : "Simulate write failure"}
      </button>
    </div>
  )
}

export default OptimisticUpdateFlashDemo
