"use client"

import * as React from "react"
import "./form-wizard.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface WizardField {
  name: string
  label: string
  placeholder?: string
  required?: boolean
  type?: "text" | "email"
}

export interface WizardStep {
  id: string
  title: string
  fields?: WizardField[]
  description?: string
}

export interface FormWizardProps {
  steps: WizardStep[]
  /** Optional localStorage key enabling draft state + step persistence. */
  storageKey?: string
  /** Initial values map keyed by field name. */
  initialValues?: Record<string, string>
  onComplete?: (values: Record<string, string>) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.36, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function FormWizard({
  steps,
  storageKey,
  initialValues = {},
  onComplete,
  className = "",
}: FormWizardProps) {
  const reduce = useReducedMotion()
  const [stepIdx, setStepIdx] = React.useState(0)
  const [dir, setDir] = React.useState<1 | -1>(1)
  const [values, setValues] = React.useState<Record<string, string>>(initialValues)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [done, setDone] = React.useState(false)
  const [restoredDraft, setRestoredDraft] = React.useState(false)

  // Hydrate safely after mount to avoid SSR hydration mismatches
  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw) as { stepIdx?: number; values?: Record<string, string> }
      if (parsed.values) setValues((prev) => ({ ...prev, ...parsed.values }))
      if (typeof parsed.stepIdx === "number" && parsed.stepIdx < steps.length) {
        setStepIdx(parsed.stepIdx)
      }
      setRestoredDraft(true)
    } catch {
      // ignore corrupted draft
    }
  }, [storageKey, steps.length])

  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ stepIdx, values }))
    } catch {
      // ignore quota errors
    }
  }, [storageKey, stepIdx, values])

  const current = steps[stepIdx] ?? steps[0]
  const isLast = stepIdx === steps.length - 1

  const validateStep = (): boolean => {
    if (!current?.fields) return true
    const nextErr: Record<string, string> = {}
    for (const f of current.fields) {
      const val = (values[f.name] ?? "").trim()
      if (f.required && !val) {
        nextErr[f.name] = `${f.label} is required`
      } else if (f.type === "email" && val && (!val.includes("@") || !val.includes("."))) {
        nextErr[f.name] = "Enter a valid email"
      }
    }
    setErrors(nextErr)
    return Object.keys(nextErr).length === 0
  }

  const nextStep = () => {
    if (!validateStep()) return
    if (isLast) {
      setDone(true)
      onComplete?.(values)
      if (storageKey && typeof window !== "undefined") {
        window.localStorage.removeItem(storageKey)
      }
      return
    }
    setDir(1)
    setStepIdx((i) => Math.min(steps.length - 1, i + 1))
  }

  const prevStep = () => {
    setErrors({})
    setDir(-1)
    setStepIdx((i) => Math.max(0, i - 1))
  }

  const resetAll = () => {
    setDone(false)
    setStepIdx(0)
    setValues(initialValues)
    setErrors({})
    setRestoredDraft(false)
    if (storageKey && typeof window !== "undefined") {
      window.localStorage.removeItem(storageKey)
    }
  }

  const progressPct = done ? 100 : Math.round(((stepIdx + 1) / steps.length) * 100)

  return (
    <div className={`rg-fw ${className}`}>
      <div className="rg-fw__head">
        <div className="rg-fw__steps" role="list" aria-label="Wizard progress">
          {steps.map((s, idx) => {
            const passed = done || idx < stepIdx
            const active = !done && idx === stepIdx
            return (
              <div key={s.id} className="rg-fw__step" data-active={active ? "on" : undefined} data-done={passed ? "on" : undefined} role="listitem">
                <span className="rg-fw__num">
                  {passed ? (
                    <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
                      <path d="M3.5 8.5 L6.7 11.4 L12.5 4.8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </span>
                <span className="rg-fw__stitle">{s.title}</span>
              </div>
            )
          })}
        </div>
        {restoredDraft && !done && <span className="rg-fw__draft">Draft saved</span>}
      </div>

      <div className="rg-fw__prog">
        <motion.span
          className="rg-fw__prog-bar"
          animate={{ width: `${progressPct}%` }}
          transition={reduce ? INSTANT : { duration: 0.25, ease: EASE_OUT }}
        />
      </div>

      <div className="rg-fw__body">
        <AnimatePresence mode="popLayout" initial={false}>
          {done ? (
            <motion.div
              key="done"
              className="rg-fw__done"
              initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              <span className="rg-fw__done-badge">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
                  <motion.path
                    d="M3.5 8.5 L6.7 11.4 L12.5 4.8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduce ? INSTANT : { duration: 0.28, ease: EASE_OUT }}
                  />
                </svg>
                Setup complete
              </span>
              <p className="rg-fw__done-copy">
                Configured {Object.values(values).filter(Boolean).join(" · ") || "your workspace"}.
              </p>
              <motion.button
                type="button"
                className="rg-fw__btn rg-fw__btn--ghost"
                onClick={resetAll}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
              >
                Start over
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key={current.id}
              className="rg-fw__pane"
              initial={reduce ? false : { opacity: 0, x: dir * 14, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -14, filter: "blur(4px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              {current.description && <p className="rg-fw__desc">{current.description}</p>}
              {current.fields && (
                <div className="rg-fw__fields">
                  {current.fields.map((f) => {
                    const err = errors[f.name]
                    return (
                      <label key={f.name} className="rg-fw__field">
                        <span className="rg-fw__flabel">
                          {f.label}
                          {err && <span className="rg-fw__ferr">{err}</span>}
                        </span>
                        <motion.input
                          type={f.type ?? "text"}
                          className="rg-fw__input"
                          data-err={err ? "on" : undefined}
                          value={values[f.name] ?? ""}
                          placeholder={f.placeholder}
                          animate={err && !reduce ? { x: [0, -5, 4, -2, 0] } : { x: 0 }}
                          transition={err ? { duration: 0.28 } : INSTANT}
                          onChange={(e) => {
                            const nextVal = e.target.value
                            setValues((prev) => ({ ...prev, [f.name]: nextVal }))
                            if (errors[f.name]) {
                              setErrors((prev) => {
                                const copy = { ...prev }
                                delete copy[f.name]
                                return copy
                              })
                            }
                          }}
                        />
                      </label>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!done && (
        <div className="rg-fw__foot">
          <motion.button
            type="button"
            className="rg-fw__btn rg-fw__btn--ghost"
            disabled={stepIdx === 0}
            onClick={prevStep}
            whileTap={reduce || stepIdx === 0 ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            Back
          </motion.button>
          <motion.button
            type="button"
            className="rg-fw__btn rg-fw__btn--primary"
            onClick={nextStep}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            {isLast ? "Finish" : "Continue"}
          </motion.button>
        </div>
      )}
    </div>
  )
}

export default FormWizard
