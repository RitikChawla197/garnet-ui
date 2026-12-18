"use client"

import * as React from "react"
import { VoiceWaveform, type VoiceState } from "@/components/ui/voice-waveform"

export function VoiceWaveformDemo() {
  const [state, setState] = React.useState<VoiceState>("speaking")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <VoiceWaveform state={state} />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["listening", "thinking", "speaking", "idle"] as const).map((s) => (
          <button
            key={s}
            className="ctl"
            data-on={state === s ? "on" : undefined}
            onClick={() => setState(s)}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

export default VoiceWaveformDemo
