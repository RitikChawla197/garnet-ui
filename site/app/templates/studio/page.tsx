import type { Metadata } from "next"

import { GarnetStudioAgentWorkspaceTemplate } from "@/components/templates/garnet-studio-agent-workspace"

export const metadata: Metadata = {
  title: "Garnet Studio — Agent Workspace — Garnet UI",
  description: "Agent workspace IDE: reasoning stream, tool calls, approvals and citations.",
}

export default function GarnetStudioAgentWorkspacePage() {
  return <GarnetStudioAgentWorkspaceTemplate />
}
