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

const CHAR_SPRING = { type: "spring" as const, stiffness: 580, damping: 28, mass: 0.45 }
const CARET_SPRING = { type: "spring" as const, stiffness: 740, damping: 42, mass: 0.35 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const
const SHAKE = [0, -5, 4, -2, 0]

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
  const [caretX, setCaretX] = React.useState<number | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const cellRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const firedAt = React.useRef("")
  const reduce = Boolean(useReducedMotion())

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
  const showCaret = focused && !value[caretIndex] && status !== "verifying" && status !== "success"

  React.useLayoutEffect(() => {
    const cell = cellRefs.current[caretIndex]
    if (cell) {
      setCaretX(cell.offsetLeft + cell.offsetWidth / 2)
    }
  }, [caretIndex, length])

  return (
    <div
      className={`rg-otp ${className}`.trim()}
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

      <motion.div
        className="rg-otp__cells"
        aria-hidden="true"
        animate={{ x: status === "error" && !reduce ? SHAKE : 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
      >
        {cells.map((i) => {
          const char = value[i]
          const isActive = showCaret && i === caretIndex
          return (
            <motion.div
              key={i}
              ref={(el) => {
                cellRefs.current[i] = el
              }}
              className="rg-otp__cell"
              data-filled={char ? "on" : undefined}
              data-active={isActive ? "on" : undefined}
              initial={false}
              animate={
                reduce
                  ? undefined
                  : status === "success"
                    ? { y: [0, -5, 0], scale: [1, 1.07, 1] }
                    : { y: 0, scale: 1 }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : status === "success"
                    ? { duration: 0.34, delay: i * 0.045, ease: EASE_OUT }
                    : { duration: 0.16, ease: EASE_OUT }
              }
            >
              <span className="rg-otp__clip">
                <AnimatePresence initial={false}>
                  {char && (
                    <motion.span
                      key={`${i}:${char}`}
                      className="rg-otp__char"
                      initial={reduce ? false : { opacity: 0, y: -10, scale: 0.78 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.8 }}
                      transition={reduce ? { duration: 0 } : CHAR_SPRING}
                    >
                      {mask ? "•" : char}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>

              {/* Brief accent bloom when a digit lands (GPU opacity + scale only) */}
              <AnimatePresence initial={false}>
                {char && !reduce && (
                  <motion.span
                    key={`b:${i}:${char}`}
                    className="rg-otp__bloom"
                    initial={{ opacity: 0.72, scale: 0.86 }}
                    animate={{ opacity: 0, scale: 1.08 }}
                    transition={{ duration: 0.36, ease: "easeOut" }}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}

        {showCaret && caretX !== null && (
          <motion.span
            aria-hidden="true"
            className="rg-otp__caret"
            initial={false}
            animate={{ x: caretX - 1 }}
            transition={reduce ? { duration: 0 } : CARET_SPRING}
          >
            <span key={caretIndex} className="rg-otp__caret-bar" />
          </motion.span>
        )}
      </motion.div>
    </div>
  )
}

export default OtpInput
