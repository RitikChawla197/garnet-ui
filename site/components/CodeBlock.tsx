"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { highlightCode } from "@/lib/highlight"

export function CodeBlock({
  code,
  lang = "tsx",
  filename,
}: {
  code: string
  lang?: string
  filename?: string
}) {
  const [copied, setCopied] = React.useState(false)
  const reduce = useReducedMotion()
  const highlighted = React.useMemo(() => highlightCode(code, lang), [code, lang])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <div className="code">
      <div className="code__bar">
        <span className="code__lang">{filename ?? lang}</span>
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
