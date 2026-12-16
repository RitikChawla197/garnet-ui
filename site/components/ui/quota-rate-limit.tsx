"use client"

import * as React from "react"
import "./quota-rate-limit.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface QuotaRateLimitProps {
  /** Maximum requests allowed in the current window. Defaults to 100. */
  limit?: number
  /** Controlled remaining requests in the window. */
  remaining?: number
  /** Initial remaining requests when uncontrolled. Defaults to 28. */
  defaultRemaining?: number
  /** Initial seconds until the rate limit window resets. Defaults to 45. */
  resetSeconds?: number
  /** Key or tenant scope identifier shown in header. */
  scopeLabel?: string
  /** Fallback route label displayed when quota hits 0 (graceful degradation). */
  fallbackRoute?: string
  onConsume?: (nextRemaining: number) => void
  onReset?: () => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function formatSecs(total: number): string {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

export function QuotaRateLimit({
  limit = 100,
  remaining: controlledRemaining,
  defaultRemaining = 28,
  resetSeconds = 45,
  scopeLabel = "prod-shared-key",
  fallbackRoute = "Cached + Mini model",
  onConsume,
  onReset,
  className = "",
}: QuotaRateLimitProps) {
  const reduce = useReducedMotion()
  const [internalRem, setInternalRem] = React.useState(controlledRemaining ?? defaultRemaining)
  const rem = controlledRemaining ?? internalRem
  const [secsLeft, setSecsLeft] = React.useState(resetSeconds)

  // Client-only countdown interval for SSR hydration safety
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setSecsLeft((s) => (s <= 1 ? resetSeconds : s - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [resetSeconds])

  const pct = Math.max(0, Math.min(100, Math.round((rem / Math.max(1, limit)) * 100)))
  const status = rem === 0 ? "degraded" : pct <= 25 ? "warn" : "healthy"

  const consume = (delta: number) => {
    const next = Math.max(0, rem - delta)
    if (controlledRemaining === undefined) setInternalRem(next)
    onConsume?.(next)
  }

  const reset = () => {
    if (controlledRemaining === undefined) setInternalRem(limit)
    setSecsLeft(resetSeconds)
    onReset?.()
  }

  return (
    <div className={`rg-qrl ${className}`} data-status={status}>
      <div className="rg-qrl__head">
        <div className="rg-qrl__id">
          <span className="rg-qrl__dot" aria-hidden="true" />
          <span className="rg-qrl__scope">{scopeLabel}</span>
        </div>
        <span className="rg-qrl__timer" aria-live="polite">
          Resets in {formatSecs(secsLeft)}
        </span>
      </div>

      <div className="rg-qrl__meter">
        <div className="rg-qrl__nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={rem}
              className="rg-qrl__rem"
              initial={reduce ? false : { y: 5, opacity: 0, filter: "blur(3px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { y: -5, opacity: 0, filter: "blur(3px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              {rem}
            </motion.span>
          </AnimatePresence>
          <span className="rg-qrl__limit">/ {limit} req remaining</span>
        </div>
        <span className="rg-qrl__badge" data-status={status}>
          {status === "degraded" ? "Degraded mode" : status === "warn" ? "Low quota" : "Healthy"}
        </span>
      </div>

      <div className="rg-qrl__track">
        <motion.span
          className="rg-qrl__bar"
          data-status={status}
          animate={{ width: `${pct}%` }}
          transition={reduce ? INSTANT : { duration: 0.25, ease: EASE_OUT }}
        />
      </div>

      <AnimatePresence initial={false}>
        {status === "degraded" && (
          <motion.div
            key="degraded"
            className="rg-qrl__fallback"
            initial={reduce ? false : { height: 0, opacity: 0, filter: "blur(3px)" }}
            animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            Primary quota exhausted — gracefully serving via <strong>{fallbackRoute}</strong>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rg-qrl__foot">
        <motion.button
          type="button"
          className="rg-qrl__btn"
          disabled={rem === 0}
          onClick={() => consume(10)}
          whileTap={reduce || rem === 0 ? undefined : { scale: 0.96 }}
          transition={PRESS}
        >
          Send burst (-10)
        </motion.button>
        <motion.button
          type="button"
          className="rg-qrl__btn rg-qrl__btn--ghost"
          onClick={reset}
          whileTap={reduce ? undefined : { scale: 0.96 }}
          transition={PRESS}
        >
          Reset window
        </motion.button>
      </div>
    </div>
  )
}

export default QuotaRateLimit
