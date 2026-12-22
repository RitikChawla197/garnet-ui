"use client"

import * as React from "react"
import "./promo-code-field.css"
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react"

export interface PromoResult {
  ok: boolean
  /** What the code gave them — "20% off", "Free shipping". */
  label?: string
  /** Why it failed. Shown verbatim. */
  message?: string
}

export interface PromoCodeFieldProps {
  /** Return (or resolve to) the outcome. Throwing is treated as a failure. */
  onApply: (code: string) => Promise<PromoResult> | PromoResult
  onRemove?: (code: string) => void
  label?: string
  placeholder?: string
  /** Restore a code already on the cart. */
  defaultApplied?: { code: string; label?: string }
  disabled?: boolean
  className?: string
}

type Phase = "idle" | "checking" | "applied" | "error"

export function PromoCodeField({
  onApply,
  onRemove,
  label = "Promo code",
  placeholder = "Enter code",
  defaultApplied,
  disabled = false,
  className,
}: PromoCodeFieldProps) {
  const reduce = useReducedMotion()
  const shake = useAnimationControls()
  const id = React.useId()

  const [phase, setPhase] = React.useState<Phase>(defaultApplied ? "applied" : "idle")
  const [code, setCode] = React.useState("")
  const [applied, setApplied] = React.useState(defaultApplied ?? null)
  const [message, setMessage] = React.useState("")

  const inputRef = React.useRef<HTMLInputElement>(null)
  // Guards against a slow first request resolving after a second one and
  // overwriting the newer answer.
  const attempt = React.useRef(0)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const value = code.trim()
    if (!value || phase === "checking" || disabled) return

    const mine = ++attempt.current
    setPhase("checking")
    setMessage("")

    let result: PromoResult
    try {
      result = await onApply(value)
    } catch {
      result = { ok: false, message: "We couldn't check that code. Try again." }
    }

    if (mine !== attempt.current) return

    if (result.ok) {
      setApplied({ code: value, label: result.label })
      setPhase("applied")
      setCode("")
    } else {
      setPhase("error")
      setMessage(result.message ?? "That code isn't valid.")
      if (!reduce) shake.start({ x: [0, -5, 4, -3, 0], transition: { duration: 0.33 } })
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }

  function remove() {
    const was = applied
    attempt.current++
    setApplied(null)
    setPhase("idle")
    setMessage("")
    if (was) onRemove?.(was.code)
    // Focus has to go somewhere deliberate — the chip it was on is gone.
    window.requestAnimationFrame(() => inputRef.current?.focus())
  }

  const busy = phase === "checking"
  const invalid = phase === "error"

  return (
    <div className={["rg-promo", className].filter(Boolean).join(" ")} data-phase={phase}>
      <AnimatePresence initial={false} mode="wait">
        {phase === "applied" && applied ? (
          <motion.div
            key="chip"
            className="rg-promo__chip"
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 480, damping: 34 }}
          >
            <motion.svg
              className="rg-promo__tick"
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
            >
              <motion.path
                d="M3.5 8.4 6.6 11.5 12.5 5"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3, delay: 0.05, ease: "easeOut" }}
              />
            </motion.svg>

            <span className="rg-promo__chip-text">
              <strong>{applied.code.toUpperCase()}</strong>
              {applied.label ? <span className="rg-promo__gain">{applied.label}</span> : null}
            </span>

            <button
              type="button"
              className="rg-promo__remove"
              onClick={remove}
              disabled={disabled}
              aria-label={`Remove promo code ${applied.code.toUpperCase()}`}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" />
              </svg>
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            className="rg-promo__form"
            onSubmit={submit}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <motion.div className="rg-promo__row" animate={shake}>
              <label className="rg-sr" htmlFor={id}>
                {label}
              </label>
              <input
                ref={inputRef}
                id={id}
                className="rg-promo__input"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder={placeholder}
                value={code}
                disabled={disabled || busy}
                aria-invalid={invalid || undefined}
                aria-describedby={message ? `${id}-msg` : undefined}
                onChange={(e) => {
                  setCode(e.target.value)
                  // Clearing the error as they type is the difference between
                  // a field that corrects itself and one that nags.
                  if (phase === "error") {
                    setPhase("idle")
                    setMessage("")
                  }
                }}
              />
              <button
                type="submit"
                className="rg-promo__apply"
                disabled={disabled || busy || !code.trim()}
              >
                <AnimatePresence initial={false} mode="wait">
                  {busy ? (
                    <motion.span
                      key="spin"
                      className="rg-promo__spinner"
                      aria-hidden="true"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                    />
                  ) : (
                    <motion.span
                      key="label"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                    >
                      Apply
                    </motion.span>
                  )}
                </AnimatePresence>
                <span className="rg-sr">{busy ? "Checking code" : "Apply promo code"}</span>
              </button>
            </motion.div>
          </motion.form>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {message ? (
          <motion.p
            id={`${id}-msg`}
            className="rg-promo__msg"
            role="status"
            initial={reduce ? false : { opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.18 }}
          >
            {message}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default PromoCodeField
