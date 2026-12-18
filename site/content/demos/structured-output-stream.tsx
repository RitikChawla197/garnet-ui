"use client"

import * as React from "react"
import { StructuredOutputStream, type OutputField } from "@/components/ui/structured-output-stream"

const SCHEMA: OutputField[] = [
  { key: "company", label: "Company", fill: 0.45 },
  { key: "role", label: "Role", fill: 0.6 },
  { key: "seniority", label: "Seniority", type: "enum", fill: 0.3 },
  { key: "salary", label: "Base salary", type: "number", fill: 0.35 },
  { key: "remote", label: "Remote", type: "boolean", fill: 0.2 },
  { key: "stack", label: "Stack", type: "array", fill: 0.8 },
]

const FULL: Record<string, unknown> = {
  company: "Northwind Labs",
  role: "Platform engineer",
  seniority: "Senior",
  salary: 148000,
  remote: true,
  stack: ["TypeScript", "Postgres", "Kubernetes"],
}

export function StructuredOutputStreamDemo() {
  const [step, setStep] = React.useState(0)
  const [run, setRun] = React.useState(0)

  React.useEffect(() => {
    setStep(0)
    const id = setInterval(() => {
      setStep((s) => {
        if (s >= SCHEMA.length) {
          clearInterval(id)
          return s
        }
        return s + 1
      })
    }, 620)
    return () => clearInterval(id)
  }, [run])

  const data = React.useMemo(() => {
    const out: Record<string, unknown> = {}
    for (let i = 0; i < step; i++) out[SCHEMA[i].key] = FULL[SCHEMA[i].key]
    return out
  }, [step])

  return (
    <div className="demo-center">
      <StructuredOutputStream
        schema={SCHEMA}
        data={data}
        title="Job posting"
        streaming={step < SCHEMA.length}
      />
      <button className="ctl" onClick={() => setRun((r) => r + 1)}>
        Replay
      </button>
    </div>
  )
}

export default StructuredOutputStreamDemo
