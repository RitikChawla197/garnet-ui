"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"

export function ButtonDemo() {
  const [phase, setPhase] = React.useState<"idle" | "loading" | "success">("idle")
  const [count, setCount] = React.useState(0)
  const [copied, setCopied] = React.useState(false)
  const [openIcon, setOpenIcon] = React.useState(false)
  const timerRef = React.useRef<number | undefined>(undefined)
  const copyTimerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => {
    window.clearTimeout(timerRef.current)
    window.clearTimeout(copyTimerRef.current)
  }, [])

  const runSave = () => {
    window.clearTimeout(timerRef.current)
    setPhase("loading")
    timerRef.current = window.setTimeout(() => {
      setPhase("success")
      timerRef.current = window.setTimeout(() => setPhase("idle"), 1300)
    }, 1000)
  }

  const runCopy = () => {
    window.clearTimeout(copyTimerRef.current)
    setCopied(true)
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1200)
  }

  const plus = (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" style={{ transform: openIcon ? "rotate(45deg)" : "none", transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)" }}>
      <path d="M8 3.5 V12.5 M3.5 8 H12.5" />
    </svg>
  )
  const arrow = (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 8 H12.5 M9 4.5 L12.5 8 L9 11.5" />
    </svg>
  )

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <Button
          variant="primary"
          rightIcon={arrow}
          loading={phase === "loading"}
          loadingLabel="Saving…"
          success={phase === "success"}
          successLabel="Saved"
          onClick={runSave}
        >
          Save changes
        </Button>
        <Button
          variant="secondary"
          leftIcon={plus}
          onClick={() => setCount((c) => c + 1)}
        >
          {count > 0 ? `Added (${count})` : "New item"}
        </Button>
        <Button
          variant="outline"
          success={copied}
          successLabel="Copied"
          onClick={runCopy}
        >
          Copy
        </Button>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
        <Button variant="ghost" size="sm">Ghost sm</Button>
        <Button
          variant="secondary"
          size="icon"
          ariaLabel={openIcon ? "Close action" : "Add item"}
          onClick={() => setOpenIcon((v) => !v)}
        >
          {plus}
        </Button>
        <Button variant="secondary" size="sm" disabled>Disabled</Button>
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Button variant="destructive" size="sm" confirmDelete>Delete</Button>
      </div>
    </div>
  )
}

export default ButtonDemo
