"use client"

import { PromptVersionHistory } from "@/components/ui/prompt-version-history"

const PROMPT_VERSIONS = [
  {
    id: "v14",
    version: "v1.4",
    author: "Maya Lin",
    timestamp: "12m ago",
    summary: "Strict schema + citation rule",
    prompt: "You are a concise coding agent.\nCite every file path with line numbers.\nReturn strict JSON when --json is set.",
  },
  {
    id: "v13",
    version: "v1.3",
    author: "Devon Patel",
    timestamp: "3h ago",
    summary: "Add file path citations",
    prompt: "You are a concise coding agent.\nInclude file paths in your summary.\nKeep explanations under 4 lines.",
  },
  {
    id: "v12",
    version: "v1.2",
    author: "Sora",
    timestamp: "2d ago",
    summary: "Initial baseline prompt",
    prompt: "You are a helpful coding assistant.\nKeep explanations under 4 lines.",
  },
]

export function PromptVersionHistoryDemo() {
  return (
    <div className="demo-center">
      <PromptVersionHistory versions={PROMPT_VERSIONS} />
    </div>
  )
}

export default PromptVersionHistoryDemo
