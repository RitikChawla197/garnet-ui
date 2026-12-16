"use client"

import * as React from "react"
import "./multi-step-onboarding-spotlight.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface OnboardingSpotlightStep {
  id: string
  targetLabel: string
  title: string
  description: string
}

export interface MultiStepOnboardingSpotlightProps {
  steps: OnboardingSpotlightStep[]
  defaultStep?: number
  onComplete?: () => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SPOT_SPRING = { type: "spring", stiffness: 360, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Multi-Step Onboarding Spotlight — Glides an optical spotlight frame across
 * interactive UI targets while cycling a guided popover step card.
 */
export function MultiStepOnboardingSpotlight({
  steps,
  defaultStep = 0,
  onComplete,
  className = "",
}: MultiStepOnboardingSpotlightProps) {
  const reduced = Boolean(useReducedMotion())
  const [stepIdx, setStepIdx] = React.useState(
    Math.max(0, Math.min(steps.length - 1, defaultStep)),
  )
  const [completed, setCompleted] = React.useState(false)
  const targetRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const [rect, setRect] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null)

  const measure = React.useCallback(() => {
    const el = targetRefs.current[stepIdx]
    if (!el) return
    setRect({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
    })
  }, [stepIdx])

  React.useLayoutEffect(() => {
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [measure])

  const current = steps[stepIdx]
  const isLast = stepIdx === steps.length - 1

  const go = (next: number) => {
    if (next < 0) return
    if (next >= steps.length) {
      setCompleted(true)
      onComplete?.()
      return
    }
    setCompleted(false)
    setStepIdx(next)
  }

  return (
    <div
      className={`rg-mso ${className}`.trim()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault()
          go(Math.min(steps.length - 1, stepIdx + 1))
        } else if (e.key === "ArrowLeft") {
          e.preventDefault()
          go(Math.max(0, stepIdx - 1))
        }
      }}
    >
      <div className="rg-mso__stage">
        <div className="rg-mso__targets" role="tablist" aria-label="Tour targets">
          {steps.map((step, i) => (
            <button
              key={step.id}
              ref={(el) => {
                targetRefs.current[i] = el
              }}
              type="button"
              role="tab"
              aria-selected={!completed && stepIdx === i}
              className="rg-mso__target"
              data-active={!completed && stepIdx === i ? "on" : undefined}
              onClick={() => {
                setCompleted(false)
                setStepIdx(i)
              }}
            >
              {step.targetLabel}
            </button>
          ))}
        </div>

        {rect && !completed ? (
          <motion.div
            className="rg-mso__ring"
            aria-hidden="true"
            initial={false}
            animate={{
              x: rect.x - 3,
              y: rect.y - 3,
              width: rect.w + 6,
              height: rect.h + 6,
            }}
            transition={reduced ? INSTANT : SPOT_SPRING}
          />
        ) : null}
      </div>

      <div className="rg-mso__card">
        <AnimatePresence mode="popLayout" initial={false}>
          {completed ? (
            <motion.div
              key="done"
              className="rg-mso__body"
              initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SPOT_SPRING}
            >
              <div className="rg-mso__card-head">
                <span className="rg-mso__badge rg-mso__badge--ok">Tour complete</span>
                <motion.button
                  type="button"
                  className="rg-mso__btn rg-mso__btn--ghost"
                  whileTap={reduced ? undefined : { scale: 0.95 }}
                  transition={PRESS_SPRING}
                  onClick={() => {
                    setCompleted(false)
                    setStepIdx(0)
                  }}
                >
                  Restart
                </motion.button>
              </div>
              <p className="rg-mso__desc">All {steps.length} workspace controls highlighted.</p>
            </motion.div>
          ) : (
            <motion.div
              key={current.id}
              className="rg-mso__body"
              initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SPOT_SPRING}
            >
              <div className="rg-mso__card-head">
                <span className="rg-mso__badge">
                  Step {stepIdx + 1} of {steps.length}
                </span>
                <span className="rg-mso__title">{current.title}</span>
              </div>
              <p className="rg-mso__desc">{current.description}</p>

              <div className="rg-mso__foot">
                <button
                  type="button"
                  className="rg-mso__btn rg-mso__btn--ghost"
                  disabled={stepIdx === 0}
                  onClick={() => go(stepIdx - 1)}
                >
                  Back
                </button>
                <motion.button
                  type="button"
                  className="rg-mso__btn rg-mso__btn--primary"
                  whileTap={reduced ? undefined : { scale: 0.95 }}
                  transition={PRESS_SPRING}
                  onClick={() => go(stepIdx + 1)}
                >
                  {isLast ? "Finish" : "Next"}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default MultiStepOnboardingSpotlight
