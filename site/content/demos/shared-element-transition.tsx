"use client"

import { SharedElementTransition } from "@/components/ui/shared-element-transition"

export function SharedElementTransitionDemo() {
  return (
    <div className="demo-center">
      <SharedElementTransition
        columns={2}
        items={[
          {
            id: "flash",
            title: "Flash 4",
            subtitle: "Sub-100ms routing",
            tag: "Fast",
            metric: "94ms",
            details: "Ideal for intent classification, inline autocomplete, and high-throughput tool calls.",
            specs: [
              { label: "Context", value: "256k" },
              { label: "Throughput", value: "184 tok/s" },
            ],
          },
          {
            id: "hydro",
            title: "Hydrogen",
            subtitle: "Deep synthesis",
            tag: "Pro",
            metric: "98.4%",
            details: "Designed for multi-file refactors, architectural reasoning, and complex verification.",
            specs: [
              { label: "Context", value: "1.0M" },
              { label: "SWE Score", value: "98.4%" },
            ],
          },
          {
            id: "guard",
            title: "Sentinel",
            subtitle: "Policy firewall",
            tag: "Safety",
            metric: "0.2ms",
            details: "Deterministic PII scrubbing and schema enforcement at the edge of every tool invocation.",
            specs: [
              { label: "Rules", value: "42 active" },
              { label: "Overhead", value: "< 1ms" },
            ],
          },
          {
            id: "embed",
            title: "Vector v3",
            subtitle: "Hybrid retrieval",
            tag: "RAG",
            metric: "18ms",
            details: "Dense + sparse retrieval tuned for codebases, docs, and structured registry manifests.",
            specs: [
              { label: "Dims", value: "1536" },
              { label: "Recall@5", value: "99.1%" },
            ],
          },
        ]}
      />
    </div>
  )
}

export default SharedElementTransitionDemo
