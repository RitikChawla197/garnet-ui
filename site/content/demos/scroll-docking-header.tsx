"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { ScrollDockingHeader } from "@/components/ui/scroll-docking-header"

export function ScrollDockingHeaderDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollDockingHeader
        height={full ? 520 : 216}
        brand="Garnet Edge"
        dockBadge="v3.2"
        ctaLabel="Deploy"
        threshold={40}
        heroEyebrow="Global Runtime"
        heroTitle="Zero cold starts"
        heroSubtitle="Scroll down to dock"
        sections={[
          {
            id: "sdh-routing",
            title: "Edge Routing",
            metric: "11ms",
            subtitle: "Dispatches tool calls to the nearest healthy regional node.",
          },
          {
            id: "sdh-policy",
            title: "Policy Sandbox",
            metric: "0.4ms",
            subtitle: "Verifies strict schema and PII redaction before execution.",
          },
          {
            id: "sdh-trace",
            title: "Trace Stream",
            metric: "60fps",
            subtitle: "Captures live execution spans without blocking main thread.",
          },
          {
            id: "sdh-sync",
            title: "Registry Sync",
            metric: "115 items",
            subtitle: "Streams signed CSS tokens and component manifests worldwide.",
          },
        ]}
      />
    </div>
  )
}

export default ScrollDockingHeaderDemo
