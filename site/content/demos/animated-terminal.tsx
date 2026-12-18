"use client"

import * as React from "react"
import { AnimatedTerminal } from "@/components/ui/animated-terminal"

export function AnimatedTerminalDemo() {
  const [preset, setPreset] = React.useState<"install" | "verify">("install")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AnimatedTerminal
        command={
          preset === "install"
            ? "npx shadcn@latest add @garnet/animated-beam"
            : "npm run build && tsc --noEmit"
        }
        lines={
          preset === "install"
            ? [
                { text: "✔ Checking registry manifest...", tone: "muted" },
                { text: "✔ Fetching animated-node-beam.tsx + .css", tone: "info" },
                { text: "Done. Component ready in components/ui.", tone: "success" },
              ]
            : [
                { text: "✔ Compiled 124 registry components", tone: "muted" },
                { text: "✔ Zero type errors across routes", tone: "info" },
                { text: "Ready for edge deployment (1.8s)", tone: "success" },
              ]
        }
      />
      <div style={{ display: "flex", gap: 6 }}>
        {(["install", "verify"] as const).map((p) => (
          <button
            key={p}
            className="ctl"
            data-on={preset === p ? "on" : undefined}
            onClick={() => setPreset(p)}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

export default AnimatedTerminalDemo
