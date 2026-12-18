import type { Metadata } from "next"

import { ApexDevtoolsPlaygroundTemplate } from "@/components/templates/apex-devtools-playground"

export const metadata: Metadata = {
  title: "Apex — DevTools & API Playground — Garnet UI",
  description:
    "API playground composed from Garnet components: endpoint tree, response explorer with timing, route benchmarks, prompt evaluation, request diff and an MCP tool inspector.",
}

export default function ApexDevtoolsPlaygroundPage() {
  return <ApexDevtoolsPlaygroundTemplate />
}
