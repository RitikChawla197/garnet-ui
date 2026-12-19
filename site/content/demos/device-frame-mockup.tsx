"use client"

import * as React from "react"
import { DeviceFrameMockup } from "@/components/ui/device-frame-mockup"

const Screen = ({ tint }: { tint: string }) => (
  <div style={{ display: "grid", gridTemplateRows: "auto 1fr auto", height: "100%", background: "#141418", padding: 12, gap: 10 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 26, height: 26, borderRadius: "50%", background: tint }} />
      <span style={{ display: "grid", gap: 3 }}>
        <span style={{ width: 62, height: 7, borderRadius: 4, background: "rgba(255,255,255,0.22)" }} />
        <span style={{ width: 38, height: 5, borderRadius: 4, background: "rgba(255,255,255,0.12)" }} />
      </span>
    </div>
    <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
      {[72, 54, 86, 44].map((w, i) => (
        <span
          key={i}
          style={{
            justifySelf: i % 2 ? "end" : "start",
            width: `${w}%`, height: 26, borderRadius: 12,
            background: i % 2 ? tint : "rgba(255,255,255,0.09)",
          }}
        />
      ))}
    </div>
    <span style={{ height: 30, borderRadius: 15, background: "rgba(255,255,255,0.07)" }} />
  </div>
)

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 26, alignItems: "center", justifyContent: "center", flexWrap: "wrap", padding: "10px 0" }}>
      <DeviceFrameMockup width={200} tilt={-6} float label="Phone showing a chat thread">
        <Screen tint="var(--accent, #c01c3c)" />
      </DeviceFrameMockup>
      <DeviceFrameMockup device="tablet" width={250} time="10:24" label="Tablet showing the same app">
        <Screen tint="#5d60f7" />
      </DeviceFrameMockup>
    </div>
  )
}
