"use client"

import { LatencyBreakdownWaterfall } from "@/components/ui/latency-breakdown-waterfall"

export function LatencyBreakdownWaterfallDemo() {
  return (
    <div className="demo-center">
      <LatencyBreakdownWaterfall
        title="Trace #4108"
        stages={[
          {
            id: "ret",
            label: "Retrieval",
            tone: "retrieval",
            startMs: 0,
            durationMs: 140,
            detail: "Hybrid BM25 + vector search (14 chunks)",
          },
          {
            id: "tls",
            label: "Tools",
            tone: "tools",
            startMs: 110,
            durationMs: 230,
            detail: "verify_entitlement() + cache lookup",
          },
          {
            id: "inf",
            label: "Inference",
            tone: "inference",
            startMs: 340,
            durationMs: 680,
            detail: "180ms TTFT + 500ms token stream",
          },
          {
            id: "pst",
            label: "Post-proc",
            tone: "post",
            startMs: 1020,
            durationMs: 90,
            detail: "Citation span alignment & PII scan",
          },
        ]}
      />
    </div>
  )
}

export default LatencyBreakdownWaterfallDemo
