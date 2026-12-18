"use client"

import * as React from "react"
import { PasswordStrength } from "@/components/ui/password-strength"

export function PasswordDemo() {
  const [value, setValue] = React.useState("")
  return (
    <div className="demo-center">
      <PasswordStrength value={value} onChange={setValue} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setValue("hunter2")}>Weak</button>
        <button className="ctl" onClick={() => setValue("Hunter2horse")}>Better</button>
        <button className="ctl" onClick={() => setValue("Hunter2-horse-staple!")}>Strong</button>
        <button className="ctl" onClick={() => setValue("")}>Clear</button>
      </div>
    </div>
  )
}

export default PasswordDemo
