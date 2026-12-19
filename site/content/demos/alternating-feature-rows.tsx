"use client"

import * as React from "react"
import { AlternatingFeatureRows, type FeatureRowItem } from "@/components/ui/alternating-feature-rows"

const panel = (label: string) => (
  <div
    style={{
      display: "grid",
      placeItems: "center",
      aspectRatio: "4 / 3",
      background:
        "radial-gradient(80% 70% at 30% 20%, color-mix(in srgb, var(--accent, #c01c3c) 28%, transparent), transparent 70%), rgba(128,128,128,0.08)",
      boxShadow: "inset 0 0 0 1px rgba(128,128,128,0.2)",
      fontSize: 11,
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      opacity: 0.55,
    }}
  >
    {label}
  </div>
)

const ROWS: FeatureRowItem[] = [
  {
    id: "r1",
    eyebrow: "Artificial intelligence",
    title: "Models trained on your data, not the open web",
    description:
      "We fine-tune on what your business actually knows, so the answers come back in your language rather than a plausible average of everyone else's.",
    bullets: ["Private training data", "Evaluated against your own cases", "Deployed in your cloud"],
    ctaLabel: "See the approach",
    href: "#ai",
    media: panel("Model"),
  },
  {
    id: "r2",
    eyebrow: "Custom chatbots",
    title: "Assistants that know when to stop guessing",
    description:
      "Retrieval, citations and a refusal path. A chatbot that says it does not know is worth more than one that is confidently wrong.",
    bullets: ["Grounded retrieval", "Inline citations", "Escalation to a human"],
    ctaLabel: "See an example",
    href: "#chat",
    media: panel("Chat"),
  },
  {
    id: "r3",
    eyebrow: "AI-driven analytics",
    title: "The number, and what moved it",
    description:
      "Dashboards answer what happened. These answer why, by holding the model against the data it was asked about.",
    bullets: ["Attribution by segment", "Anomaly alerts", "Exportable findings"],
    media: panel("Analytics"),
  },
]

export default function Demo() {
  return <AlternatingFeatureRows rows={ROWS} />
}
