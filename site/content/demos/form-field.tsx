"use client"

import * as React from "react"
import { FormField } from "@/components/ui/form-field"

export function FormFieldDemo() {
  const [bio, setBio] = React.useState("Builds design systems.")
  const [email, setEmail] = React.useState("not-an-email")
  const bad = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)

  const box: React.CSSProperties = {
    height: 36,
    padding: "0 11px",
    borderRadius: 9,
    border: "1px solid rgba(237,237,240,.14)",
    background: "rgba(255,255,255,.03)",
    color: "inherit",
    font: "inherit",
    fontSize: 13,
    outline: "none",
  }

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 320 }}>
        <FormField
          label="Work email"
          required
          description="We only use this for billing receipts."
          error={bad ? "That doesn't look like an email address." : undefined}
        >
          <input style={box} value={email} onChange={(e) => setEmail(e.target.value)} />
        </FormField>

        <FormField label="Short bio" optional count={{ value: bio.length, max: 60 }}>
          {(parts) => (
            <textarea
              {...parts}
              style={{ ...box, height: 56, padding: "8px 11px", resize: "none" }}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          )}
        </FormField>
      </div>
    </div>
  )
}

export default FormFieldDemo
