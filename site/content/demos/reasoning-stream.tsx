"use client"

import * as React from "react"
import { ReasoningStream } from "@/components/ui/reasoning-stream"

export function ReasoningDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <ReasoningStream
        key={key}
        collapseOnFinish={false}
        text="The registry resolves from the repo root, so the CLI never needs a server. It pins to a commit before reading any file, which means an install is reproducible even if the branch moves underneath it."
      />
      <div><button className="ctl" onClick={() => setKey((k) => k + 1)}>Replay stream</button></div>
    </div>
  )
}

export default ReasoningDemo
