"use client"

import * as React from "react"
import "./scrollytelling-figure.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ScrollyStep {
  id: string
  index: string
  title: string
  copy: string
}

export interface ScrollytellingFigureProps {
  steps?: ScrollyStep[]
  className?: string
}

const DEFAULT_STEPS: ScrollyStep[] = [
  { id: "sc1", index: "01", title: "Intake", copy: "Prompt & context tokens converge onto policy router." },
  { id: "sc2", index: "02", title: "Guard", copy: "Schema rules and PII filters run inside 0.4ms gate." },
  { id: "sc3", index: "03", title: "Dispatch", copy: "Signed response streams straight to nearest edge node." },
]

const FIGURE_SPRING = { type: "spring", stiffness: 360, damping: 28, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Scrollytelling Pinned Figure — Interactive diagram pinned alongside scrollable
 * narrative steps, morphing state as each chapter scrolls or is selected.
 */
export function ScrollytellingFigure({
  steps = DEFAULT_STEPS,
  className = "",
}: ScrollytellingFigureProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState(0)

  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el) return
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    const ratio = el.scrollTop / max
    const next = Math.min(steps.length - 1, Math.max(0, Math.round(ratio * (steps.length - 1))))
    setActive(next)
  }

  return (
    <div className={`rg-spf ${className}`.trim()}>
      <div ref={scrollerRef} className="rg-spf__steps" onScroll={handleScroll}>
        {steps.map((s, idx) => {
          const isCur = idx === active
          return (
            <button
              key={s.id}
              type="button"
              className="rg-spf__step"
              data-active={isCur ? "on" : undefined}
              onClick={() => setActive(idx)}
            >
              <span className="rg-spf__idx">{s.index}</span>
              <span className="rg-spf__title">{s.title}</span>
              <span className="rg-spf__copy">{s.copy}</span>
            </button>
          )
        })}
      </div>

      {/* Pinned mutating figure */}
      <div className="rg-spf__figure">
        <AnimatePresence mode="wait" initial={false}>
          <motion.svg
            key={active}
            viewBox="0 0 110 110"
            className="rg-spf__svg"
            initial={reduced ? undefined : { opacity: 0, scale: 0.88, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.92, filter: "blur(3px)" }}
            transition={reduced ? INSTANT : FIGURE_SPRING}
            aria-hidden="true"
          >
            <circle cx="55" cy="55" r="44" fill="none" className="rg-spf__ring" />
            {active === 0 ? (
              <>
                <line x1="20" y1="55" x2="55" y2="55" className="rg-spf__accent-line" />
                <circle cx="55" cy="55" r="7" className="rg-spf__dot" />
              </>
            ) : null}
            {active === 1 ? (
              <>
                <polygon points="55,25 81,55 55,85 29,55" fill="none" className="rg-spf__accent-line" />
                <circle cx="55" cy="55" r="9" className="rg-spf__dot" />
              </>
            ) : null}
            {active === 2 ? (
              <>
                <circle cx="55" cy="55" r="28" fill="none" className="rg-spf__accent-line" />
                <line x1="55" y1="55" x2="90" y2="55" className="rg-spf__accent-line" />
                <circle cx="90" cy="55" r="5" className="rg-spf__dot" />
              </>
            ) : null}
          </motion.svg>
        </AnimatePresence>
        <span className="rg-spf__fig-cap">
          Fig {steps[active]?.index} · {steps[active]?.title}
        </span>
      </div>
    </div>
  )
}

export default ScrollytellingFigure
