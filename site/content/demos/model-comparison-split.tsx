"use client"

import { ModelComparisonSplit } from "@/components/ui/model-comparison-split"

export function ModelComparisonSplitDemo() {
  return (
    <div className="demo-center">
      <ModelComparisonSplit
        prompt="Explain zero-downtime key rotation in 12 words."
        defaultWinnerId="flash"
        panes={[
          {
            id: "sonnet",
            model: "Claude Sonnet",
            latencyMs: 390,
            costUsd: 0.0021,
            tokens: 48,
            output: "Issue dual active keys, shift traffic gradually, then revoke expired secrets cleanly.",
          },
          {
            id: "flash",
            model: "Gemini Flash",
            latencyMs: 165,
            costUsd: 0.0004,
            tokens: 44,
            output: "Publish new key alongside current secret, verify callers, retire old key safely.",
          },
        ]}
      />
    </div>
  )
}

export default ModelComparisonSplitDemo
