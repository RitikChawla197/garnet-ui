"use client"

import * as React from "react"
import { FloatingToolbarEditor } from "@/components/ui/floating-toolbar-editor"

const SEED = `## Release notes

We shipped the ordered waitlist this week. Enrolment now opens in the order
people joined rather than all at once, which removes the refresh race.

Select any of this text and the toolbar finds it.`

export function FloatingToolbarEditorDemo() {
  const [value, setValue] = React.useState(SEED)
  return (
    <div className="demo-center">
      <FloatingToolbarEditor value={value} onChange={setValue} rows={8} />
    </div>
  )
}

export default FloatingToolbarEditorDemo
