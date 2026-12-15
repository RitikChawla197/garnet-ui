"use client"

import * as React from "react"
import "./copy-button.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type CopyState = "idle" | "copied" | "error"

export interface CopyButtonProps {
  /** Text to put on the clipboard. */
  value: string
  label?: string
  copiedLabel?: string
  errorLabel?: string
  /** Milliseconds before it returns to rest. */
  timeout?: number
  /** Icon only, no label. */
  iconOnly?: boolean
  onCopy?: (value: string) => void
  onError?: (error: unknown) => void
  /** Corner radius in px. Inline, so the layout animation can scale-correct it. */
  radius?: number
  className?: string
}

/** Clipboard API needs a secure context. Fall back without losing the
 *  user's current selection, which the usual execCommand snippet destroys. */
async function writeClipboard(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  const ta = document.createElement("textarea")
  ta.value = text
  ta.setAttribute("readonly", "")
  ta.style.cssText = "position:fixed;top:-1000px;left:0;opacity:0;pointer-events:none"
  document.body.appendChild(ta)

  const sel = document.getSelection()
  const previous = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null

  ta.select()
  let ok = false
  try {
    ok = document.execCommand("copy")
  } finally {
    document.body.removeChild(ta)
    if (previous && sel) {
      sel.removeAllRanges()
      sel.addRange(previous)
    }
  }
  if (!ok) throw new Error("Clipboard write was refused")
}

function Clipboard() {
  return (
    <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5.4" y="2.2" width="7.2" height="3.2" rx="1.1" />
      <path d="M12.6 3.9h1.5a1.3 1.3 0 0 1 1.3 1.3v9.3a1.3 1.3 0 0 1-1.3 1.3H3.9a1.3 1.3 0 0 1-1.3-1.3V5.2a1.3 1.3 0 0 1 1.3-1.3h1.5" />
    </svg>
  )
}

function Tick() {
  return (
    <svg viewBox="0 0 18 18" width="15" height="15" fill="none" aria-hidden="true">
      <path className="rg-copy__draw" d="M3.6 9.5 7.3 13 14.4 5"
        stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Warn() {
  return (
    <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      <path d="M9 4.4v5.2" />
      <circle cx="9" cy="13.1" r=".55" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  errorLabel = "Press Ctrl+C",
  timeout = 1800,
  iconOnly = false,
  onCopy,
  onError,
  radius = 9,
  className = "",
}: CopyButtonProps) {
  const [state, setState] = React.useState<CopyState>("idle")
  const timer = React.useRef<number | undefined>(undefined)
  const reduce = useReducedMotion()

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const run = async () => {
    window.clearTimeout(timer.current)
    try {
      await writeClipboard(value)
      setState("copied")
      onCopy?.(value)
    } catch (err) {
      setState("error")
      onError?.(err)
    }
    timer.current = window.setTimeout(() => setState("idle"), timeout)
  }

  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 560, damping: 32, mass: 0.6 }

  const text = state === "copied" ? copiedLabel : state === "error" ? errorLabel : label

  return (
    <motion.button
      type="button"
      layout={reduce ? false : true}
      style={{ borderRadius: radius }}
      transition={spring}
      className={`rg-copy ${className}`}
      data-state={state}
      data-icon-only={iconOnly ? "on" : undefined}
      onClick={run}
      aria-label={iconOnly ? text : undefined}
      whileTap={reduce ? undefined : { scale: 0.96 }}
    >
      <span className="rg-copy__icon">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            className="rg-copy__glyph"
            initial={
              reduce
                ? { opacity: 0 }
                : { scale: 0.55, opacity: 0, filter: "blur(3px)", rotate: -18 }
            }
            animate={{ scale: 1, opacity: 1, filter: "blur(0px)", rotate: 0 }}
            exit={
              reduce
                ? { opacity: 0 }
                : { scale: 0.55, opacity: 0, filter: "blur(3px)", rotate: 18 }
            }
            transition={spring}
          >
            {state === "copied" ? <Tick /> : state === "error" ? <Warn /> : <Clipboard />}
          </motion.span>
        </AnimatePresence>
      </span>

      {!iconOnly && (
        <span className="rg-copy__labels">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={state}
              className="rg-copy__label"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 5, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(3px)" }}
              transition={reduce ? { duration: 0 } : { duration: 0.13, ease: [0.22, 1, 0.36, 1] }}
            >
              {text}
            </motion.span>
          </AnimatePresence>
        </span>
      )}

      <span className="rg-copy__sr" role="status" aria-live="polite">
        {state === "copied" ? "Copied to clipboard" : state === "error" ? "Copy failed" : ""}
      </span>
    </motion.button>
  )
}

export default CopyButton
