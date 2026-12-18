"use client"

import { CopyButton } from "@/components/ui/copy-button"

const COPY_SNIPPET = "npx shadcn@latest add ritikchawla197/garnet-ui/copy-button"

export function CopyDemo() {
  return (
    <div className="demo-center">
      <div
        style={{
          display: "flex", alignItems: "center", gap: 10, maxWidth: "100%", minWidth: 0,
          padding: "9px 9px 9px 13px", background: "var(--surface)",
          border: "1px solid var(--line)", borderRadius: 11,
        }}
      >
        <code
          style={{
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            fontSize: 12, color: "var(--fg)", minWidth: 0,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}
        >
          {COPY_SNIPPET}
        </code>
        <CopyButton value={COPY_SNIPPET} iconOnly />
      </div>
      <CopyButton value={COPY_SNIPPET} />
    </div>
  )
}

export default CopyDemo
