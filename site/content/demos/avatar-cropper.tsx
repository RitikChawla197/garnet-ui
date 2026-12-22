"use client"

import * as React from "react"
import { AvatarCropper } from "@/components/ui/avatar-cropper"

export function AvatarCropperDemo() {
  const [out, setOut] = React.useState<string | null>(null)
  return (
    <div className="demo-center">
      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
        <AvatarCropper viewport={150} size={256} onChange={(r) => setOut(r?.dataUrl ?? null)} />
        <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center", paddingTop: 22 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              border: "1px solid rgba(237,237,240,.14)",
              background: out ? `center/cover url(${out})` : "rgba(255,255,255,.04)",
            }}
            aria-label="Result preview"
          />
          <span style={{ fontSize: 10.5, opacity: 0.42 }}>{out ? "256px PNG" : "Result"}</span>
        </div>
      </div>
    </div>
  )
}

export default AvatarCropperDemo
