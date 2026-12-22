"use client"

import * as React from "react"
import { SlugInput } from "@/components/ui/slug-input"
import { InputField } from "@/components/ui/input-field"

const TAKEN = new Set(["getting-started", "hello-world", "cafe-sao-paulo"])

export function SlugInputDemo() {
  const [title, setTitle] = React.useState("Café São Paulo")
  // Starts empty so the field is still tracking — edit the slug and it
  // stops following, which is the behaviour worth seeing.
  const [slug, setSlug] = React.useState("")

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 330 }}>
        <InputField label="Title" value={title} onValueChange={setTitle} clearable={false} />
        <SlugInput
          source={title}
          value={slug}
          onChange={setSlug}
          prefix="acme.com/"
          checkAvailability={async (s) => {
            await new Promise((r) => setTimeout(r, 500))
            return !TAKEN.has(s)
          }}
        />
      </div>
    </div>
  )
}

export default SlugInputDemo
