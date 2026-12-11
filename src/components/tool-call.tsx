"use client"

import * as React from "react"
import "./tool-call.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type ToolCallStatus = "pending" | "running" | "success" | "error"

export interface ToolCallProps {
  /** Name of the tool the model invoked, e.g. `search_web`. */
  name: string
  status?: ToolCallStatus
  /** Arguments the model passed. Rendered as pretty JSON. */
  args?: Record<string, unknown>
  /** Result returned to the model. */
  result?: string
  /** Final duration in ms. While `running`, a live timer is shown instead. */
  durationMs?: number
  defaultOpen?: boolean
  className?: string
}

const STATUS_LABEL: Record<ToolCallStatus, string> = {
  pending: "queued",
  running: "running",
  success: "done",
  error: "failed",
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M5 12.5 10 17.5 19 7"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  )
}

function Cross() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M7 7 17 17 M17 7 7 17"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3 }}
      />
    </svg>
  )
}

export function ToolCall({
  name,
  status = "success",
  args,
  result,
  durationMs,
  defaultOpen = false,
  className = "",
}: ToolCallProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [elapsed, setElapsed] = React.useState(0)
  const reduce = useReducedMotion()

  React.useEffect(() => {
    if (status !== "running") return
    setElapsed(0)
    const started = performance.now()
    const id = window.setInterval(() => setElapsed(performance.now() - started), 80)
    return () => window.clearInterval(id)
  }, [status])

  const time =
    status === "running"
      ? `${(elapsed / 1000).toFixed(1)}s`
      : durationMs != null
        ? `${(durationMs / 1000).toFixed(1)}s`
        : null

  const hasBody = Boolean(args || result)

  return (
    <div className={`rg-tool rg-tool--${status} ${className}`} data-status={status}>
      {status === "running" && <span className="rg-tool__sweep" aria-hidden />}

      <button
        type="button"
        className="rg-tool__head"
        onClick={() => hasBody && setOpen((v) => !v)}
        aria-expanded={hasBody ? open : undefined}
        disabled={!hasBody}
      >
        <span className="rg-tool__status" aria-hidden>
          <AnimatePresence mode="wait" initial={false}>
            {status === "success" ? (
              <motion.span
                key="ok"
                className="rg-tool__glyph"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 520, damping: 26 }}
              >
                <Check />
              </motion.span>
            ) : status === "error" ? (
              <motion.span
                key="err"
                className="rg-tool__glyph"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, x: reduce ? 0 : [0, -3, 3, -2, 0] }}
                transition={{ type: "spring", stiffness: 520, damping: 22 }}
              >
                <Cross />
              </motion.span>
            ) : (
              <motion.span
                key="dot"
                className="rg-tool__dot"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
              />
            )}
          </AnimatePresence>
        </span>

        <span className="rg-tool__name">{name}</span>
        <span className="rg-tool__badge">{STATUS_LABEL[status]}</span>
        {time && (
          <span className="rg-tool__time" style={{ fontVariantNumeric: "tabular-nums" }}>
            {time}
          </span>
        )}
        {hasBody && (
          <motion.span
            className="rg-tool__chev"
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            aria-hidden
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.span>
        )}
      </button>

      <AnimatePresence initial={false}>
        {open && hasBody && (
          <motion.div
            key="body"
            className="rg-tool__body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={
              reduce
                ? { duration: 0 }
                : { height: { duration: 0.34, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.2 } }
            }
          >
            <div className="rg-tool__inner">
              {args && (
                <section>
                  <h4>Arguments</h4>
                  <pre>{JSON.stringify(args, null, 2)}</pre>
                </section>
              )}
              {result && (
                <section>
                  <h4>Result</h4>
                  <pre className="rg-tool__result">{result}</pre>
                </section>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ToolCall
