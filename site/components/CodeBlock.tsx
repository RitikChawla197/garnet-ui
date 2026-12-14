"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { highlightCode } from "@/lib/highlight"

export function CodeBlock({
  code,
  lang = "tsx",
  filename,
  jsxCode,
  jsxFilename,
}: {
  code: string
  lang?: string
  filename?: string
  jsxCode?: string
  jsxFilename?: string
}) {
  const [mode, setMode] = React.useState<"tsx" | "jsx">("tsx")
  const [copied, setCopied] = React.useState(false)
  const reduce = useReducedMotion()
  const activeCode = mode === "jsx" && jsxCode ? jsxCode : code
  const activeLang = mode === "jsx" && jsxCode ? "jsx" : lang
  const activeFilename = mode === "jsx" && jsxCode ? (jsxFilename ?? "example.jsx") : (filename ?? lang)
  const highlighted = React.useMemo(
    () => highlightCode(activeCode, activeLang),
    [activeCode, activeLang],
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <div className="code">
      <div className="code__bar">
        <span className="code__lang">{activeFilename}</span>
        {jsxCode && (
          <div className="code__switch" role="tablist" aria-label="Language format">
            {(["tsx", "jsx"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                className="code__switch-btn"
                onClick={() => setMode(m)}
              >
                {m.toUpperCase()}
              </button>
            ))}
          </div>
        )}
        <button className="code__copy" data-done={copied} onClick={copy}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "done" : "copy"}
              initial={reduce ? false : { opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -2 }}
              transition={reduce ? { duration: 0 } : { duration: 0.14 }}
            >
              {copied ? "Copied" : "Copy"}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <pre>
        <code>{highlighted}</code>
      </pre>
    </div>
  )
}
