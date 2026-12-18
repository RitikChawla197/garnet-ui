import type { Metadata } from "next"

import { SentinelAiGovernanceConsoleTemplate } from "@/components/templates/sentinel-ai-governance-console"

export const metadata: Metadata = {
  title: "Sentinel — AI Governance Console — Garnet UI",
  description: "Governance console: policy violations, PII redaction, permissions, quotas and spend.",
}

export default function SentinelAiGovernanceConsolePage() {
  return <SentinelAiGovernanceConsoleTemplate />
}
