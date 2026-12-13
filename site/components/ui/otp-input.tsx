"use client"

import * as React from "react"
import "./otp-input.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type OtpStatus = "idle" | "verifying" | "error" | "success"

export interface OtpInputProps {
  /** Number of digits. */
  length?: number
  /** Controlled value. Omit for uncontrolled. */
  value?: string
  onChange?: (value: string) => void
  /** Fired once the final character is entered. */
  onComplete?: (value: string) => void
  status?: OtpStatus
  /** Render filled characters as dots. */
  mask?: boolean
  /** Allow letters as well as digits. */
  alphanumeric?: boolean
  autoFocus?: boolean
  label?: string
  className?: string
}

export function OtpInput({
  length = 6,
  value: controlled,
  onChange,
  onComplete,
  status = "idle",
  mask = false,
  alphanumeric = false,
  autoFocus = false,
  label = "Verification code",
  className = "",
}: OtpInputProps) {
  const [uncontrolled, setUncontrolled] = React.useState("")
  const value = controlled ?? uncontrolled
  const [focused, setFocused] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const firedAt = React.useRef("")
  const reduce = useReducedMotion()

  React.useEffect(() => setMounted(true), [])
  React.useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  const pattern = alphanumeric ? /[^a-zA-Z0-9]/g : /[^0-9]/g

  const commit = (next: string) => {
    const clean = next.replace(pattern, "").slice(0, length)
    if (controlled === undefined) setUncontrolled(clean)
    onChange?.(clean)
    if (clean.length === length && firedAt.current !== clean) {
      firedAt.current = clean
      onComplete?.(clean)
    }
    if (clean.length < length) firedAt.current = ""
  }

  const cells = Array.from({ length }, (_, i) => i)
  const caretIndex = Math.min(value.length, length - 1)
  const showCaret = focused && status !== "verifying" && status !== "success"

  /* Motion is opt-in after mount, so the server and the first client render
     emit identical markup. */
  const anim = mounted && !reduce

  const charIn = anim ? { opacity: 0, y: -14, scale: 0.55, filter: "blur(3px)" } : false
  const charSpring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 700, damping: 24, mass: 0.42 }

  const cellAnimate = (i: number) => {
    if (!anim) return undefined
    if (status === "success") return { scale: [1, 1.1, 1], y: [0, -4, 0] }
    if (status === "error") return { x: [0, -3, 3, -2, 2, 0] }
    return { scale: 1, x: 0, y: 0 }
  }

  const cellTransition = (i: number) => {
    if (reduce) return { duration: 0 }
    if (status === "success")
      return { duration: 0.46, delay: i * 0.058, ease: [0.22, 1, 0.36, 1] as const }
    if (status === "error")
      return { duration: 0.34, delay: i * 0.022, ease: "easeInOut" as const }
    return { type: "spring" as const, stiffness: 520, damping: 30 }
  }

  return (
    <div
      className={`rg-otp ${className}`}
      data-status={status}
      data-shake={status === "error" ? "on" : undefined}
    >
      {/* One real input behind the cells: native paste, iOS and Android
          one-time-code autofill, IME and keyboard navigation all work. */}
      <input
        ref={inputRef}
        className="rg-otp__field"
        value={value}
        onChange={(e) => commit(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        type={alphanumeric ? "text" : "tel"}
        inputMode={alphanumeric ? "text" : "numeric"}
        autoComplete="one-time-code"
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={length}
        aria-label={label}
        aria-invalid={status === "error"}
        disabled={status === "verifying" || status === "success"}
      />

      <div className="rg-otp__cells" aria-hidden="true">
        {cells.map((i) => {
          const char = value[i]
          const isCaret = showCaret && i === caretIndex
          return (
            <motion.div
              key={i}
              className="rg-otp__cell"
              data-filled={char ? "on" : undefined}
              data-active={isCaret ? "on" : undefined}
              initial={false}
              animate={cellAnimate(i)}
              transition={cellTransition(i)}
            >
              {isCaret && (
                <motion.span
                  layoutId={mounted ? "rg-otp-caret" : undefined}
                  className="rg-otp__caret"
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 780, damping: 42, mass: 0.5 }
                  }
                />
              )}

              <AnimatePresence mode="popLayout" initial={false}>
                {char && (
                  <motion.span
                    key={`${i}:${char}`}
                    className="rg-otp__char"
                    initial={charIn}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    exit={
                      anim
                        ? { opacity: 0, y: 12, scale: 0.6, filter: "blur(3px)" }
                        : { opacity: 0 }
                    }
                    transition={charSpring}
                  >
                    {mask ? "•" : char}
                  </motion.span>
                )}
              </AnimatePresence>

              {/* brief accent bloom as a character lands */}
              <AnimatePresence initial={false}>
                {char && anim && (
                  <motion.span
                    key={`f:${i}:${char}`}
                    className="rg-otp__bloom"
                    initial={{ opacity: 0.85, scale: 0.84 }}
                    animate={{ opacity: 0, scale: 1.12 }}
                    transition={{ duration: 0.52, ease: "easeOut" }}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      <div className="rg-otp__sweep" data-on={status === "success" ? "on" : undefined} />
    </div>
  )
}

export default OtpInput
