"use client"

import { DiffProposal } from "@/components/ui/diff-proposal"

export function DiffDemo() {
  return (
    <div className="demo-center">
      <DiffProposal
        filename="registry.json"
        startLine={2}
        lines={[
          { type: "context", text: '  "name": "garnet-ui",' },
          { type: "remove", text: '  "homepage": "https://your-ui.com",' },
          { type: "add", text: '  "homepage": "https://garnet-ui-lime.vercel.app",' },
          { type: "add", text: '  "description": "AI interface components.",' },
          { type: "context", text: '  "items": [' },
        ]}
      />
    </div>
  )
}

export default DiffDemo
