"use client"

import { SlashCommand, type SlashCommandOption } from "@/components/ui/slash-command"

const SLASH_CMDS: SlashCommandOption[] = [
  { command: "summarize", label: "Summarize", description: "Condense thread to 3 bullets" },
  { command: "cite", label: "Cite sources", description: "Attach primary docs inline" },
  { command: "diff", label: "Propose diff", description: "Output patch proposal" },
]

export function SlashCommandDemo() {
  return (
    <div className="demo-center">
      <SlashCommand commands={SLASH_CMDS} initialValue="/" />
    </div>
  )
}

export default SlashCommandDemo
