import type { Metadata } from "next"

import { NexusAiSaasLandingTemplate } from "@/components/templates/nexus-ai-saas-landing"

export const metadata: Metadata = {
  title: "Nexus — AI SaaS Landing — Garnet UI",
  description: "Marketing landing page for an AI SaaS product, composed from Garnet components.",
}

export default function NexusAiSaasLandingPage() {
  return <NexusAiSaasLandingTemplate />
}
