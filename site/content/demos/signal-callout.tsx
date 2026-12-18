"use client"

import * as React from "react"
import { SignalCallout } from "@/components/ui/signal-callout"

export function SignalCalloutDemo() {
  const [tone, setTone] = React.useState<"signal" | "trace" | "amber">("signal")
  const [inspected, setInspected] = React.useState(0)

  return (
    <div className="demo-center">
      <SignalCallout
        tone={tone}
        eyebrow={
          tone === "signal"
            ? "Branch Signal Detected"
            : tone === "trace"
              ? "Upstream Verified"
              : "Latency Drift"
        }
        label={
          tone === "signal"
            ? "Inspect prerequisite context branch"
            : tone === "trace"
              ? "Schema check passed on commit 8f4a"
              : "Edge route re-balanced (+18ms)"
        }
        detail="Detected a forked dependency trace upstream of the active step. Inspect cached context diffs before promoting this branch."
        metrics={[
          { label: "Node", value: "branch-04" },
          { label: "Delta", value: "14ms" },
        ]}
        actionLabel={inspected ? `Inspected (${inspected})` : "Jump to branch"}
        onInspect={() => setInspected((c) => c + 1)}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["signal", "trace", "amber"] as const).map((t) => (
          <button
            key={t}
            className="ctl"
            data-on={tone === t ? "on" : undefined}
            onClick={() => setTone(t)}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

export default SignalCalloutDemo
