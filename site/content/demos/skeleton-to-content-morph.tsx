"use client"

import * as React from "react"
import { SkeletonToContentMorph } from "@/components/ui/skeleton-to-content-morph"

export function SkeletonToContentMorphDemo() {
  const [loading, setLoading] = React.useState(true)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <SkeletonToContentMorph
        loading={loading}
        title="Hydrogen Cluster"
        subtitle="6 edge POPs active · zero policy drift"
        tag="Healthy"
        metrics={[
          { label: "P95 Latency", value: "84ms" },
          { label: "Throughput", value: "184/s" },
        ]}
      />
      <button className="ctl" data-on={!loading ? "on" : undefined} onClick={() => setLoading((v) => !v)}>
        {loading ? "Resolve content" : "Back to skeleton"}
      </button>
    </div>
  )
}

export default SkeletonToContentMorphDemo
