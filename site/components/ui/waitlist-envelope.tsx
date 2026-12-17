"use client"

import * as React from "react"
import "./waitlist-envelope.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface WaitlistEnvelopeProps {
  placeholder?: string
  queueNumber?: string
  onSubmitEmail?: (email: string) => void
  className?: string
}

const SEAL_SPRING = { type: "spring", stiffness: 360, damping: 26, mass: 0.72 } as const
const INSTANT = { duration: 0 } as const

/**
 * Sealable Waitlist Envelope — Minimal email input tucked inside a hairline
 * envelope frame that folds its triangular flap and stamps an --accent diamond seal on submit.
 */
export function WaitlistEnvelope({
  placeholder = "you@domain.com",
  queueNumber = "#412",
  onSubmitEmail,
  className = "",
}: WaitlistEnvelopeProps) {
  const reduced = Boolean(useReducedMotion())
  const [email, setEmail] = React.useState("")
  const [sealed, setSealed] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSealed(true)
    onSubmitEmail?.(email.trim())
  }

  return (
    <div className={`rg-wle ${className}`.trim()} data-sealed={sealed ? "on" : undefined}>
      <div className="rg-wle__envelope">
        {/* Hairline envelope fold SVG flap */}
        <motion.svg
          viewBox="0 0 320 68"
          className="rg-wle__flap"
          preserveAspectRatio="none"
          aria-hidden="true"
          animate={
            reduced
              ? undefined
              : {
                  scaleY: sealed ? 1 : -0.35,
                  opacity: sealed ? 1 : 0.3,
                }
          }
          transition={reduced ? INSTANT : SEAL_SPRING}
        >
          <path d="M1 1 L160 54 L319 1" fill="none" className="rg-wle__flap-line" />
        </motion.svg>

        <AnimatePresence mode="wait" initial={false}>
          {!sealed ? (
            <motion.form
              key="form"
              className="rg-wle__form"
              onSubmit={handleSubmit}
              initial={reduced ? undefined : { opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, y: 6, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SEAL_SPRING}
            >
              <label className="rg-wle__eyebrow" htmlFor="rg-wle-input">
                Early Access Dispatch
              </label>
              <div className="rg-wle__row">
                <input
                  id="rg-wle-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={placeholder}
                  className="rg-wle__input"
                />
                <button type="submit" className="rg-wle__btn">
                  Join →
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="sealed"
              className="rg-wle__confirmed"
              initial={reduced ? undefined : { opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SEAL_SPRING}
            >
              <span className="rg-wle__seal" aria-hidden="true" />
              <div className="rg-wle__confirm-copy">
                <span className="rg-wle__confirm-title">Sealed · Queue {queueNumber}</span>
                <span className="rg-wle__confirm-sub">{email}</span>
              </div>
              <button
                type="button"
                className="rg-wle__reset"
                onClick={() => setSealed(false)}
              >
                Edit
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default WaitlistEnvelope
