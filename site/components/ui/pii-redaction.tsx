"use client"

import * as React from "react"
import "./pii-redaction.css"
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from "motion/react"

export interface PiiField {
  label: string
  category?: string
  value: string
}

export interface PiiAccessEntry {
  id: string
  field: string
  actor: string
  timestamp: string
}

export interface PiiRedactionProps {
  /** Text with `{{key}}` placeholders matching entries in `fields`. */
  text: string
  fields: Record<string, PiiField>
  actor?: string
  canReveal?: boolean
  onReveal?: (entry: PiiAccessEntry) => void
  className?: string
}

const INSTANT: Transition = { duration: 0 }
const SWAP: Transition = { type: "spring", duration: 0.42, bounce: 0.14 }
const PRESS: Transition = { type: "spring", stiffness: 520, damping: 18, mass: 0.5 }

const swapVariants: Variants = {
  enter: { y: 4, opacity: 0, filter: "blur(4px)" },
  center: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: { y: -4, opacity: 0, filter: "blur(4px)" },
}

export function PiiRedaction({
  text,
  fields,
  actor = "sec-analyst",
  canReveal = true,
  onReveal,
  className = "",
}: PiiRedactionProps) {
  const [revealed, setRevealed] = React.useState<Record<string, boolean>>({})
  const [log, setLog] = React.useState<PiiAccessEntry[]>([])
  const [deniedId, setDeniedId] = React.useState<string | null>(null)
  const reduce = !!useReducedMotion()
  const swap = reduce ? INSTANT : SWAP

  const toggleField = (key: string) => {
    const field = fields[key]
    if (!field) return
    if (!canReveal) {
      setDeniedId(key)
      window.setTimeout(() => setDeniedId(null), 900)
      return
    }
    const nextOpen = !revealed[key]
    setRevealed((prev) => ({ ...prev, [key]: nextOpen }))
    if (nextOpen) {
      const now = new Date()
      const stamp = now.toTimeString().slice(0, 8)
      const entry: PiiAccessEntry = {
        id: `${key}-${now.getTime()}`,
        field: field.label,
        actor,
        timestamp: stamp,
      }
      setLog((prev) => [entry, ...prev].slice(0, 4))
      onReveal?.(entry)
    }
  }

  const parts = React.useMemo(() => text.split(/(\{\{[a-zA-Z0-9_-]+\}\})/g), [text])

  return (
    <div data-slot="pii-redaction" className={`rg-pii ${className}`} role="region" aria-label="Redacted content">
      <div className="rg-pii__head">
        <span className="rg-pii__title">Protected payload</span>
        <span className={`rg-pii__perm ${canReveal ? "rg-pii__perm--ok" : ""}`}>
          <span className="rg-pii__perm-dot" aria-hidden="true" />
          {canReveal ? `role: ${actor}` : "read-only role"}
        </span>
      </div>

      <p className="rg-pii__text">
        {parts.map((part, idx) => {
          const m = part.match(/^\{\{([a-zA-Z0-9_-]+)\}\}$/)
          if (!m) return <React.Fragment key={idx}>{part}</React.Fragment>
          const key = m[1]
          const field = fields[key]
          if (!field) return <React.Fragment key={idx}>{part}</React.Fragment>
          const isOpen = Boolean(revealed[key])
          const isDenied = deniedId === key
          const maskLen = Math.min(11, Math.max(6, field.value.length))
          const stateKey = isDenied ? "denied" : isOpen ? "open" : "masked"

          return (
            <motion.button
              key={key}
              type="button"
              className={`rg-pii__token ${isOpen ? "rg-pii__token--open" : ""}`}
              onClick={() => toggleField(key)}
              aria-pressed={isOpen}
              aria-label={isOpen ? `Mask ${field.label}` : `Reveal ${field.label}`}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              animate={isDenied && !reduce ? { x: [0, -3, 3, -2, 0] } : { x: 0 }}
              transition={isDenied ? { duration: 0.28 } : PRESS}
            >
              {field.category && <span className="rg-pii__cat">{field.category}</span>}
              <span className="rg-pii__val-wrap">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={stateKey}
                    className={`rg-pii__val ${stateKey === "masked" ? "rg-pii__val--blur" : ""}`}
                    variants={swapVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={swap}
                  >
                    {isDenied ? "Permission required" : isOpen ? field.value : "•".repeat(maskLen)}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.button>
          )
        })}
      </p>

      <AnimatePresence initial={false}>
        {log.length > 0 && (
          <motion.div
            className="rg-pii__log"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? swap : { height: { duration: 0.24, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.16 } }}
          >
            <span className="rg-pii__log-head">Access log ({log.length})</span>
            {log.map((item) => (
              <div className="rg-pii__log-row" key={item.id}>
                <span>
                  {item.actor} revealed {item.field}
                </span>
                <span>{item.timestamp}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PiiRedaction
