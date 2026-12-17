"use client"

import * as React from "react"
import "./retry-backoff-banner.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type RetryBannerStatus = "retrying" | "canceled" | "succeeded"

export interface RetryBackoffBannerProps {
  /** Initial attempt number. Defaults to 2. */
  attempt?: number
  /** Maximum attempts allowed. Defaults to 4. */
  maxAttempts?: number
  /** Base backoff delay in seconds. Defaults to 4. */
  delaySeconds?: number
  reason?: string
  onRetryNow?: () => void
  onCancel?: () => void
  onReset?: () => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function RetryBackoffBanner({
  attempt: initialAttempt = 2,
  maxAttempts = 4,
  delaySeconds = 4,
  reason = "Upstream 429 · Backing off exponentially",
  onRetryNow,
  onCancel,
  onReset,
  className = "",
}: RetryBackoffBannerProps) {
  const reduce = useReducedMotion()
  const [attempt, setAttempt] = React.useState(initialAttempt)
  const [status, setStatus] = React.useState<RetryBannerStatus>("retrying")
  const [secsLeft, setSecsLeft] = React.useState(delaySeconds)

  React.useEffect(() => {
    if (status !== "retrying") return
    const id = window.setInterval(() => {
      setSecsLeft((s) => {
        if (s <= 1) {
          setAttempt((a) => {
            if (a >= maxAttempts) {
              setStatus("succeeded")
              return a
            }
            return a + 1
          })
          return Math.min(16, delaySeconds * Math.pow(2, attempt - 1))
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [status, delaySeconds, maxAttempts, attempt])

  const handleRetryNow = () => {
    onRetryNow?.()
    if (attempt >= maxAttempts) {
      setStatus("succeeded")
      return
    }
    setAttempt((a) => a + 1)
    setSecsLeft(delaySeconds)
    setStatus("retrying")
  }

  const handleCancel = () => {
    setStatus("canceled")
    onCancel?.()
  }

  const handleReset = () => {
    setAttempt(initialAttempt)
    setSecsLeft(delaySeconds)
    setStatus("retrying")
    onReset?.()
  }

  const ringPct = status === "retrying" ? secsLeft / Math.max(1, delaySeconds) : 0
  const circ = 2 * Math.PI * 6.5

  return (
    <div className={`rg-rbb ${className}`} data-status={status} role="status" aria-live="polite">
      <div className="rg-rbb__left">
        <div className="rg-rbb__ring" aria-hidden="true">
          <svg viewBox="0 0 18 18" width="18" height="18" fill="none">
            <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeOpacity="0.16" strokeWidth="2" />
            {status === "retrying" ? (
              <motion.circle
                cx="9"
                cy="9"
                r="6.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={circ}
                animate={{ strokeDashoffset: circ * (1 - Math.min(1, ringPct)) }}
                transition={reduce ? INSTANT : { duration: 0.4, ease: EASE_OUT }}
                transform="rotate(-90 9 9)"
              />
            ) : (
              <path
                d={status === "succeeded" ? "M5.5 9.3 L8 11.7 L12.7 6.5" : "M6.3 6.3 L11.7 11.7 M11.7 6.3 L6.3 11.7"}
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </div>

        <div className="rg-rbb__copy">
          <div className="rg-rbb__title-row">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={status}
                className="rg-rbb__title"
                initial={reduce ? false : { y: 4, opacity: 0, filter: "blur(3px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                {status === "retrying" ? (
                  <span className="rg-rbb__retry-msg">
                    <span>Retrying in</span>{" "}
                    <span className="rg-rbb__countdown">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={secsLeft}
                          className="rg-rbb__sec"
                          initial={reduce ? false : { y: 3, opacity: 0.35 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={reduce ? { opacity: 0 } : { y: -3, opacity: 0.2 }}
                          transition={reduce ? INSTANT : { duration: 0.09, ease: EASE_OUT }}
                        >
                          {secsLeft}s
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </span>
                ) : status === "canceled" ? (
                  "Retry canceled"
                ) : (
                  "Connection restored"
                )}
              </motion.span>
            </AnimatePresence>
            <span className="rg-rbb__attempt">
              Attempt {attempt}/{maxAttempts}
            </span>
          </div>
          <span className="rg-rbb__reason">{reason}</span>
        </div>
      </div>

      <div className="rg-rbb__actions">
        {status === "retrying" ? (
          <>
            <motion.button
              type="button"
              className="rg-rbb__btn rg-rbb__btn--primary"
              onClick={handleRetryNow}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={PRESS}
            >
              Retry now
            </motion.button>
            <motion.button
              type="button"
              className="rg-rbb__btn rg-rbb__btn--ghost"
              onClick={handleCancel}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={PRESS}
            >
              Cancel
            </motion.button>
          </>
        ) : (
          <motion.button
            type="button"
            className="rg-rbb__btn rg-rbb__btn--ghost"
            onClick={handleReset}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            Simulate retry
          </motion.button>
        )}
      </div>
    </div>
  )
}

export default RetryBackoffBanner
