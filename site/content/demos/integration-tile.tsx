"use client"

import * as React from "react"
import { IntegrationTile } from "@/components/ui/integration-tile"

export function IntegrationTileDemo() {
  return (
    <div className="demo-center" style={{ gap: 10, width: "100%", maxWidth: 300 }}>
      <IntegrationTile name="Figma" description="Collaborative interface design." href="#figma" />
      <IntegrationTile name="GitHub" description="The leading platform for code collaboration." href="#github" />
      <IntegrationTile name="Linear" description="Issue tracking built for speed." layout="stack" />
    </div>
  )
}

export default IntegrationTileDemo
