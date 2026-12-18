"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { ChatAutoscroll, type ChatMessageItem } from "@/components/ui/chat-autoscroll"

const STREAM_INIT: ChatMessageItem[] = [
  { id: "m1", role: "user", text: "Summarize Q4 latency regressions across US-East clusters." },
  { id: "m2", role: "assistant", text: "Scanning 14 trace batches from us-east-1 and us-east-2 workers." },
  { id: "m3", role: "assistant", text: "Detected p95 jump +180ms at 14:22 UTC during cold-start scaling." },
  { id: "m4", role: "assistant", text: "Root cause isolated to uncached JWKS fetch inside edge middleware." },
  { id: "m5", role: "assistant", text: "Patched middleware cache TTL to 300s across edge POPs." },
  { id: "m6", role: "assistant", text: "Verified p95 returned to baseline 42ms across all clusters." },
]

export function ChatAutoscrollDemo() {
  const [msgs, setMsgs] = React.useState<ChatMessageItem[]>(STREAM_INIT)
  const nRef = React.useRef(5)

  const full = useCanvasFullscreen()
  const appendTurn = () => {
    const n = nRef.current++
    setMsgs((prev) => [
      ...prev,
      { id: `m-${n}`, role: "assistant", text: `Chunk #${n}: Mitigation patch verified across 3 regions.` },
    ])
  }

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <ChatAutoscroll messages={msgs} height={full ? 380 : 132} streaming />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" onClick={appendTurn}>Append chunk</button>
      </div>
    </div>
  )
}

export default ChatAutoscrollDemo
