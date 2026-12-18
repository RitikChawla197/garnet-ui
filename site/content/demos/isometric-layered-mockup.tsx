"use client"

import { IsometricLayeredMockup } from "@/components/ui/isometric-layered-mockup"

export function IsometricLayeredMockupDemo() {
  return (
    <div className="demo-center">
      <IsometricLayeredMockup
        layers={[
          { id: "l1", title: "Vector Store", subtitle: "Hybrid cosine + BM25 retrieval index", metric: "14ms" },
          { id: "l2", title: "Policy Guard", subtitle: "Deterministic PII & schema firewall", metric: "0.4ms" },
          { id: "l3", title: "Garnet Surface", subtitle: "Zero-primitive Motion UI layer", metric: "60fps" },
        ]}
      />
    </div>
  )
}

export default IsometricLayeredMockupDemo
