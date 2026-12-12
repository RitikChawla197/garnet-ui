"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import type { CssToken } from "@/lib/highlight"

export function TokenChips({ tokens }: { tokens: CssToken[] }) {
  const [copied, setCopied] = React.useState<string | null>(null)
  const reduce = useReducedMotion()

  const copyToken = async (t: CssToken) => {
    try {
      await navigator.clipboard.writeText(`${t.name}: ${t.value};`)
      setCopied(t.name)
      window.setTimeout(() => setCopied((cur) => (cur === t.name ? null : cur)), 1400)
    } catch {}
  }

  return (
    <div className="tokens">
      {tokens.map((t) => {
        const isDone = copied === t.name
        return (
          <motion.button
            type="button"
            className="token"
            key={t.name}
            data-done={isDone}
            onClick={() => copyToken(t)}
            whileTap={reduce ? undefined : { scale: 0.98 }}
            title={`Copy ${t.name}: ${t.value};`}
          >
            {t.isColor && <span className="token__swatch" style={{ background: t.value }} aria-hidden />}
            <code className="token__name">{t.name}</code>
            <span className="token__val">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDone ? "done" : "val"}
                  initial={reduce ? false : { opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -2 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.14 }}
                >
                  {isDone ? "Copied" : t.value}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
