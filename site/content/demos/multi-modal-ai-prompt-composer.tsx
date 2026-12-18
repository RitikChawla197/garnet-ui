"use client"

import { MultiModalAiPromptComposer } from "@/components/ui/multi-modal-ai-prompt-composer"

export function MultiModalAiPromptComposerDemo() {
  return (
    <div className="demo-center">
      <MultiModalAiPromptComposer
        models={["Flash 4", "Hydrogen", "Audit"]}
        initialAttachments={["schema.ts", "trace.json"]}
      />
    </div>
  )
}

export default MultiModalAiPromptComposerDemo
