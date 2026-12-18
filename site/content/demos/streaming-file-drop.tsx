"use client"

import { StreamingFileDrop } from "@/components/ui/streaming-file-drop"

export function StreamingFileDropDemo() {
  return (
    <div className="demo-center">
      <StreamingFileDrop
        initialAttachments={[
          { id: "s1", name: "architecture-v4.pdf", stage: "ready", detail: "Indexed", tokens: 4120 },
          { id: "s2", name: "incident-logs.csv", stage: "analyzing", detail: "Extracting entities & tables…" },
        ]}
      />
    </div>
  )
}

export default StreamingFileDropDemo
