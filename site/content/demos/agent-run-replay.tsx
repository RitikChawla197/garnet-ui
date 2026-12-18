"use client"

import { AgentRunReplay } from "@/components/ui/agent-run-replay"

export function AgentRunReplayDemo() {
  return (
    <div className="demo-center">
      <AgentRunReplay
        runId="run_9f3a"
        defaultStepIndex={1}
        steps={[
          {
            id: "r1",
            label: "Plan",
            kind: "thought",
            status: "ok",
            elapsedMs: 110,
            stateSummary: "Selected billing policy lookup before answering.",
            payload: '{ "intent": "refund_check" }',
          },
          {
            id: "r2",
            label: "Search",
            kind: "tool",
            status: "ok",
            elapsedMs: 280,
            stateSummary: "Retrieved 3 chunks from docs/billing.md (top 0.94).",
            payload: 'search_docs({ topK: 3, query: "annual prorate" })',
          },
          {
            id: "r3",
            label: "Draft",
            kind: "output",
            status: "ok",
            elapsedMs: 490,
            stateSummary: "Grounded answer citing chunk #14 with 96% confidence.",
            payload: '{ "tokens": 64, "cited": 2 }',
          },
          {
            id: "r4",
            label: "Verify",
            kind: "tool",
            status: "warn",
            elapsedMs: 95,
            stateSummary: "PII gate confirmed zero sensitive tax IDs exposed.",
            payload: '{ "pii_redactions": 0, "pass": true }',
          },
        ]}
      />
    </div>
  )
}

export default AgentRunReplayDemo
