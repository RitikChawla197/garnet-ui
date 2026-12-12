"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export function InstallCommand({
  command,
  variant = "hero",
}: {
  command: string
  variant?: "hero" | "inline"
}) {
  const [done, setDone] = React.useState(false)
  const reduce = useReducedMotion()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setDone(true)
      window.setTimeout(() => setDone(false), 1600)
    } catch {
      /* clipboard unavailable — the text is selectable either way */
    }
  }

  if (variant === "inline") {
    return (
      <div className="comp__foot">
        <code>{command}</code>
        <button
          className="install__copy"
          data-done={done}
          onClick={copy}
          aria-label={done ? "Copied" : "Copy command"}
        >
          {done ? "Copied" : "Copy"}
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      className="install"
      data-done={done}
      onClick={copy}
      aria-label={done ? "Copied" : "Copy command"}
    >
      <code>{command}</code>
      <span className="install__icon" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.svg
              key="check"
              viewBox="0 0 16 16"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? false : { scale: 0.65, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { scale: 0.65, opacity: 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 28 }}
            >
              <circle cx="8" cy="8" r="6.5" />
              <path d="M5.2 8.2 7 10l3.8-4" />
            </motion.svg>
          ) : (
            <motion.svg
              key="copy"
              viewBox="0 0 16 16"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? false : { scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { scale: 0.75, opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.14 }}
            >
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" />
              <path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7" />
            </motion.svg>
          )}
        </AnimatePresence>
      </span>
    </button>
  )
}
