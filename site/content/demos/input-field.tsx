"use client"

import * as React from "react"
import { InputField, type InputFieldState } from "@/components/ui/input-field"

export function InputFieldDemo() {
  const [email, setEmail] = React.useState("")
  const [slug, setSlug] = React.useState("garnet-labs")
  const [forceErr, setForceErr] = React.useState(false)
  const state: InputFieldState = forceErr
    ? "error"
    : slug.length >= 3
      ? "valid"
      : "default"

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <InputField
        label="Email address"
        type="email"
        placeholder="you@company.com"
        value={email}
        onValueChange={setEmail}
      />
      <InputField
        label="Workspace subdomain"
        prefix="https://"
        suffix=".garnet.dev"
        value={slug}
        onValueChange={(v) => {
          setForceErr(false)
          setSlug(v)
        }}
        state={state}
        helperText="Available for instant TLS provisioning."
        errorText="Subdomain already reserved — pick another slug."
      />
      <button
        type="button"
        className="ctl"
        data-on={forceErr ? "on" : undefined}
        onClick={() => setForceErr((v) => !v)}
      >
        {forceErr ? "Clear error" : "Simulate error"}
      </button>
    </div>
  )
}

export default InputFieldDemo
