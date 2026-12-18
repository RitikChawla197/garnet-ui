"use client"

import * as React from "react"
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call"

export function ToolCallDemo() {
  const [status, setStatus] = React.useState<ToolCallStatus>("running")
  const [key, setKey] = React.useState(0)
  const timerRef = React.useRef<number | undefined>(undefined)

  const run = React.useCallback(() => {
    window.clearTimeout(timerRef.current)
    setStatus("running")
    setKey((k) => k + 1)
    timerRef.current = window.setTimeout(() => setStatus("success"), 1350)
  }, [])

  React.useEffect(() => {
    timerRef.current = window.setTimeout(() => setStatus("success"), 1350)
    return () => window.clearTimeout(timerRef.current)
  }, [])

  return (
    <div className="demo-center">
      <ToolCall
        key={key}
        name="search_web"
        status={status}
        defaultOpen
        durationMs={status === "success" ? 1350 : undefined}
        args={{ query: "shadcn custom registry", max_results: 5 }}
        result={status === "success" ? '{\n  "results": 5\n}' : undefined}
      />
      <ToolCall name="write_file" status="error" durationMs={340}
        args={{ path: "registry.json" }} result="EACCES: permission denied" />
      <div><button className="ctl" onClick={run}>Run it again</button></div>
    </div>
  )
}

export default ToolCallDemo
