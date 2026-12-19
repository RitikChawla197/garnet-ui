"use client"

import * as React from "react"
import { StoreBadgeRow } from "@/components/ui/store-badge-row"

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <StoreBadgeRow
        badges={[
          { id: "ios", caption: "Download on the", name: "App Store", href: "#ios" },
          { id: "play", caption: "Get it on", name: "Google Play", href: "#play" },
        ]}
        note="Free on iOS and Android"
      />
      <StoreBadgeRow
        size="sm"
        align="center"
        badges={[
          { id: "mac", caption: "Download for", name: "macOS", href: "#mac" },
          { id: "win", caption: "Download for", name: "Windows", href: "#win" },
          { id: "linux", caption: "Download for", name: "Linux", href: "#linux" },
        ]}
      />
      <p style={{ margin: 0, fontSize: 11.5, opacity: 0.6, lineHeight: 1.6, maxWidth: 460 }}>
        The glyph is a neutral placeholder. Apple and Google both require their own badge artwork —
        pass the file they give you into each badge&apos;s <code>icon</code> slot.
      </p>
    </div>
  )
}
