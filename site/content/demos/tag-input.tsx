"use client"

import * as React from "react"
import { TagInput } from "@/components/ui/tag-input"

export function TagInputDemo() {
  const [tags, setTags] = React.useState(["design-system", "motion"])
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 330 }}>
        <TagInput
          value={tags}
          onChange={setTags}
          max={8}
          placeholder="Add a topic"
          aria-label="Topics"
          validate={(t) => (t.length > 24 ? "Keep topics under 24 characters." : null)}
        />
      </div>
    </div>
  )
}

export default TagInputDemo
