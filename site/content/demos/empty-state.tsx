"use client"

import * as React from "react"
import { EmptyState } from "@/components/ui/empty-state"

export function EmptyStateDemo() {
  const [kind, setKind] = React.useState<"first" | "search" | "error">("first")

  const props = {
    first: {
      kind: "first" as const,
      title: "No projects yet",
      description: "Create one to start tracking deploys and incidents.",
      primary: <button type="button">New project</button>,
      secondary: <button type="button">Import</button>,
    },
    search: {
      kind: "search" as const,
      title: "No matches",
      query: "billing-v2",
      description: "Try a shorter term or clear the filters.",
      secondary: <button type="button">Clear filters</button>,
    },
    error: {
      kind: "error" as const,
      title: "Couldn't load projects",
      description: "The request timed out after 30 seconds.",
      primary: <button type="button">Try again</button>,
    },
  }[kind]

  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 380, display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {(["first", "search", "error"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              style={{
                padding: "3px 9px", fontSize: 11, borderRadius: 6, cursor: "pointer",
                border: "1px solid rgba(237,237,240,.14)",
                background: kind === k ? "rgba(237,237,240,.1)" : "transparent",
                color: "inherit",
              }}
            >
              {k}
            </button>
          ))}
        </div>
        <EmptyState {...props} />
      </div>
    </div>
  )
}

export default EmptyStateDemo
