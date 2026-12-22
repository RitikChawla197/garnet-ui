"use client"

import * as React from "react"
import { InlineEdit } from "@/components/ui/inline-edit"

export function InlineEditDemo() {
  const [title, setTitle] = React.useState("Q3 migration plan")

  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 330 }}>
        <InlineEdit
          value={title}
          label="Document title"
          maxLength={60}
          validate={(t) => (t.length < 3 ? "Needs at least three characters." : null)}
          onSave={async (next) => {
            await new Promise((r) => setTimeout(r, 700))
            // Stands in for a server that rejects some values.
            if (/^test/i.test(next)) return false
            setTitle(next)
            return true
          }}
        />
        <p style={{ margin: "10px 0 0", fontSize: 11, opacity: 0.45 }}>
          Anything starting with &ldquo;test&rdquo; is rejected by the fake server.
        </p>
      </div>
    </div>
  )
}

export default InlineEditDemo
