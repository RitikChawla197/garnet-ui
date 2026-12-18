import type { Metadata } from "next"

import { RelayAutomationStudioTemplate } from "@/components/templates/relay-automation-studio"

export const metadata: Metadata = {
  title: "Relay — Automation Workflow Studio — Garnet UI",
  description:
    "Workflow automation workspace composed from Garnet components: zoomable node canvas, schedule and delivery inspector, run table with latency trace, and an execution dock.",
}

export default function RelayAutomationStudioPage() {
  return <RelayAutomationStudioTemplate />
}
