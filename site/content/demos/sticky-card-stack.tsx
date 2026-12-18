"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { StickyCardStack } from "@/components/ui/sticky-card-stack"

export function StickyCardStackDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <StickyCardStack
        height={full ? 480 : 214}
        items={[
          {
            id: "s1",
            eyebrow: "Layer 01",
            tag: "Scroll",
            title: "Context Ingestion",
            description: "Tokenizes repository files and pins the active index.",
            metric: "14.2k tokens",
          },
          {
            id: "s2",
            eyebrow: "Layer 02",
            tag: "Verify",
            title: "Policy Sandbox",
            description: "Validates tool schemas before execution begins.",
            metric: "0 violations",
          },
          {
            id: "s3",
            eyebrow: "Layer 03",
            tag: "Ship",
            title: "Deterministic Diff",
            description: "Applies scoped edits and runs type verification.",
            metric: "42ms apply",
          },
        ]}
      />
    </div>
  )
}

export default StickyCardStackDemo
