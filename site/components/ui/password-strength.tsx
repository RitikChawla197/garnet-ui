"use client"

import * as React from "react"
import "./password-strength.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface PasswordRule {
  id: string
  label: string
  test: (value: string) => boolean
}

export interface PasswordStrengthProps {
  value?: string
  onChange?: (value: string) => void
  /** Replace the default rules. Each one is a segment on the meter. */
  rules?: PasswordRule[]
  /** Fired whenever the number of satisfied rules changes. */
  onStrengthChange?: (score: number, max: number) => void
  showToggle?: boolean
  placeholder?: string
  label?: string
  name?: string
  /** Use "current-password" on a sign-in form. */
  autoComplete?: string
  className?: string
}

export const DEFAULT_RULES: PasswordRule[] = [
  { id: "length", label: "At least 12 characters", test: (v) => v.length >= 12 },
  { id: "case", label: "Upper and lower case", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: "number", label: "A number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "A symbol", test: (v) => /[^\w\s]/.test(v) },
]

const BANDS = ["empty", "weak", "fair", "good", "strong"] as const
const WORDS: Record<string, string> = {
  empty: "", weak: "Weak", fair: "Fair", good: "Good", strong: "Strong",
}

const EYE_OPEN = "M2 10C4.2 5.9 7 4.4 10 4.4C13 4.4 15.8 5.9 18 10C15.8 14.1 13 15.6 10 15.6C7 15.6 4.2 14.1 2 10Z"
const EYE_CLOSED = "M2 10C4.2 12.6 7 13.8 10 13.8C13 13.8 15.8 12.6 18 10C15.8 12.6 13 13.8 10 13.8C7 13.8 4.2 12.6 2 10Z"

function Eye({ off, reduce }: { off: boolean; reduce: boolean | null }) {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path
        animate={{ d: off ? EYE_CLOSED : EYE_OPEN }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 34 }}
      />
      <motion.circle
        cx="10"
        cy="10"
        r="2.2"
        animate={{ scale: off ? 0 : 1, opacity: off ? 0 : 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.14 }}
      />
    </svg>
  )
}

export function PasswordStrength({
  value: controlled,
  onChange,
  rules = DEFAULT_RULES,
  onStrengthChange,
  showToggle = true,
  placeholder = "Create a password",
  label = "Password",
  name = "password",
  autoComplete = "new-password",
  className = "",
}: PasswordStrengthProps) {
  const [uncontrolled, setUncontrolled] = React.useState("")
  const value = controlled ?? uncontrolled
  const [visible, setVisible] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const reduce = useReducedMotion()
  React.useEffect(() => setMounted(true), [])

  const passed = React.useMemo(() => rules.map((r) => r.test(value)), [rules, value])
  const score = passed.filter(Boolean).length
  const max = rules.length

  const lastScore = React.useRef(-1)
  React.useEffect(() => {
    if (lastScore.current === score) return
    lastScore.current = score
    onStrengthChange?.(score, max)
  }, [score, max, onStrengthChange])

  const band =
    value.length === 0 ? "empty" : BANDS[Math.max(1, Math.ceil((score / max) * 4))]

  const anim = mounted && !reduce
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 460, damping: 30, mass: 0.6 }

  return (
    <div className={`rg-pw ${className}`} data-band={band}>
      <label className="rg-pw__label" htmlFor={`${name}-field`}>
        {label}
      </label>

      <div className="rg-pw__box">
        <input
          id={`${name}-field`}
          name={name}
          className="rg-pw__input"
          type={visible ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          onChange={(e) => {
            if (controlled === undefined) setUncontrolled(e.target.value)
            onChange?.(e.target.value)
          }}
          aria-describedby={`${name}-meter`}
        />
        {showToggle && (
          <button
            type="button"
            className="rg-pw__toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            tabIndex={0}
          >
            <Eye off={!visible} reduce={reduce} />
          </button>
        )}
      </div>

      <div className="rg-pw__meter" aria-hidden="true">
        {rules.map((r, i) => (
          <span key={r.id} className="rg-pw__seg">
            <motion.span
              className="rg-pw__seg-fill"
              initial={false}
              animate={{ scaleX: i < score ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { ...spring, delay: i * 0.035 }}
            />
          </span>
        ))}
      </div>

      <div className="rg-pw__row">
        <span id={`${name}-meter`} className="rg-pw__word" role="status">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={band}
              initial={anim ? { opacity: 0, y: 3, filter: "blur(3px)" } : false}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={anim ? { opacity: 0, y: -3, filter: "blur(3px)" } : { opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.16 }}
              style={{ display: "inline-block" }}
            >
              {value.length === 0 ? " " : `${WORDS[band]} password`}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="rg-pw__count">
          {score}/{max}
        </span>
      </div>

      <ul className="rg-pw__rules">
        {rules.map((r, i) => (
          <li key={r.id} className="rg-pw__rule" data-ok={passed[i] ? "on" : undefined}>
            <span className="rg-pw__mark" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                {passed[i] ? (
                  <motion.svg
                    key="ok"
                    viewBox="0 0 16 16"
                    width="13"
                    height="13"
                    fill="none"
                    initial={anim ? { scale: 0.5, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={anim ? { scale: 0.5, opacity: 0 } : { opacity: 0 }}
                    transition={spring}
                  >
                    <path
                      className="rg-pw__draw"
                      d="M3.4 8.4 6.6 11.4 12.6 4.6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.svg>
                ) : (
                  <motion.span
                    key="dot"
                    className="rg-pw__dot"
                    initial={anim ? { scale: 0.5, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={anim ? { scale: 0.5, opacity: 0 } : { opacity: 0 }}
                    transition={spring}
                  />
                )}
              </AnimatePresence>
            </span>
            <span className="rg-pw__rule-label">{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default PasswordStrength
