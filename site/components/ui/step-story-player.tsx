"use client"

import * as React from "react"
import "./step-story-player.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface StoryStep {
  id: string
  tag: string
  title: string
  detail: string
}

export interface StepStoryPlayerProps {
  steps?: StoryStep[]
  /** Duration per step in milliseconds. Defaults to 3200. */
  stepDurationMs?: number
  className?: string
}

const DEFAULT_STEPS: StoryStep[] = [
  { id: "st1", tag: "01 · Tokens", title: "Zero wrapper dependencies", detail: "Pure React + motion springs copying cleanly into components/ui." },
  { id: "st2", tag: "02 · Optics", title: "Blur-to-focus clarity", detail: "Text and disclosures unblur smoothly without layout snapping." },
  { id: "st3", tag: "03 · Parity", title: "Adaptive light & dark ink", detail: "One --accent token drives every active state across themes." },
]

const CAP_SPRING = { type: "spring", stiffness: 420, damping: 30, mass: 0.7 } as const
const SWAP = { type: "spring", duration: 0.34, bounce: 0.12 } as const
const INSTANT = { duration: 0 } as const

/**
 * Adaptive Step Story Player — Segmented hairline indicator where the active
 * step expands into a self-filling progress capsule with play/pause & caption sync.
 */
export function StepStoryPlayer({
  steps = DEFAULT_STEPS,
  stepDurationMs = 3200,
  className = "",
}: StepStoryPlayerProps) {
  const reduced = Boolean(useReducedMotion())
  const [index, setIndex] = React.useState(0)
  const [playing, setPlaying] = React.useState(!reduced)
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    if (!playing || reduced) return
    let raf = 0
    let last = performance.now()
    let acc = progress * stepDurationMs

    const tick = (now: number) => {
      acc += now - last
      last = now
      const p = acc / stepDurationMs
      if (p >= 1) {
        acc = 0
        setProgress(0)
        setIndex((cur) => (cur + 1) % steps.length)
      } else {
        setProgress(p)
      }
      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [playing, reduced, stepDurationMs, steps.length])

  const jumpTo = (i: number) => {
    setIndex(i)
    setProgress(0)
  }

  const active = steps[index]

  return (
    <div className={`rg-ssp ${className}`.trim()}>
      <div className="rg-ssp__bar">
        <button
          type="button"
          className="rg-ssp__ctl"
          aria-label={playing ? "Pause story" : "Play story"}
          onClick={() => setPlaying((v) => !v)}
        >
          {playing ? "❚❚" : "▶"}
        </button>

        <div className="rg-ssp__dots" role="tablist" aria-label="Story steps">
          {steps.map((s, i) => {
            const isActive = i === index
            return (
              <motion.button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={s.title}
                className="rg-ssp__pill"
                data-active={isActive ? "on" : undefined}
                animate={{ width: isActive ? 54 : 16 }}
                transition={reduced ? INSTANT : CAP_SPRING}
                onClick={() => jumpTo(i)}
              >
                {isActive ? (
                  <span
                    className="rg-ssp__fill"
                    style={{ transform: `scaleX(${reduced ? 1 : progress})` }}
                  />
                ) : null}
              </motion.button>
            )
          })}
        </div>
      </div>

      {active ? (
        <div className="rg-ssp__caption">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              className="rg-ssp__slide"
              initial={reduced ? undefined : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SWAP}
            >
              <span className="rg-ssp__tag">{active.tag}</span>
              <span className="rg-ssp__title">{active.title}</span>
              <p className="rg-ssp__detail">{active.detail}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  )
}

export default StepStoryPlayer
