"use client"

import * as React from "react"
import "./interactive-hero-showcase.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface HeroModeTab {
  id: string
  label: string
  headline: string
  command: string
  metric: string
}

export interface InteractiveHeroShowcaseProps {
  eyebrow?: string
  tabs: HeroModeTab[]
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK_SPRING = { type: "spring", duration: 0.18, bounce: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 400, damping: 30, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Interactive Hero Showcase — Compact product hero block with TRACK mode tabs,
 * live blur-to-focus preview stage, and tactile peer-push CTA actions.
 */
export function InteractiveHeroShowcase({
  eyebrow = "Drop 24 · Registry Ready",
  tabs,
  className = "",
}: InteractiveHeroShowcaseProps) {
  const reduced = Boolean(useReducedMotion())
  const id = React.useId()
  const [activeId, setActiveId] = React.useState(tabs[0]?.id ?? "")
  const [hoveredCta, setHoveredCta] = React.useState<"primary" | "secondary" | null>(null)

  const current = tabs.find((t) => t.id === activeId) ?? tabs[0]

  return (
    <LayoutGroup id={`rg-ihs-${id}`}>
      <div className={`rg-ihs ${className}`.trim()}>
        <div className="rg-ihs__top">
          <span className="rg-ihs__eyebrow">{eyebrow}</span>
          <div className="rg-ihs__tabs" role="tablist" aria-label="Hero mode">
            {tabs.map((tab) => {
              const on = tab.id === current?.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className="rg-ihs__tab"
                  data-active={on ? "on" : undefined}
                  onClick={() => setActiveId(tab.id)}
                >
                  {on ? (
                    <motion.span
                      layoutId={`${id}-pill`}
                      transition={reduced ? INSTANT : TRACK_SPRING}
                      className="rg-ihs__tab-bg"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="rg-ihs__tab-lbl">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {current ? (
          <div className="rg-ihs__stage">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={current.id}
                className="rg-ihs__panel"
                initial={reduced ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduced ? { opacity: 0 } : { y: -6, opacity: 0, filter: "blur(4px)" }}
                transition={reduced ? INSTANT : SWAP_SPRING}
              >
                <h3 className="rg-ihs__headline">{current.headline}</h3>
                <div className="rg-ihs__cmd-row">
                  <code className="rg-ihs__cmd">{current.command}</code>
                  <span className="rg-ihs__metric">{current.metric}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : null}

        <div className="rg-ihs__ctas" onMouseLeave={() => setHoveredCta(null)}>
          <motion.button
            type="button"
            className="rg-ihs__cta rg-ihs__cta--primary"
            onMouseEnter={() => setHoveredCta("primary")}
            animate={
              reduced
                ? undefined
                : { x: hoveredCta === "secondary" ? -5 : 0 }
            }
            whileTap={reduced ? undefined : { scale: 0.96 }}
            transition={PRESS_SPRING}
          >
            Get components
          </motion.button>
          <motion.button
            type="button"
            className="rg-ihs__cta rg-ihs__cta--ghost"
            onMouseEnter={() => setHoveredCta("secondary")}
            animate={
              reduced
                ? undefined
                : { x: hoveredCta === "primary" ? 5 : 0 }
            }
            whileTap={reduced ? undefined : { scale: 0.96 }}
            transition={PRESS_SPRING}
          >
            Read docs
          </motion.button>
        </div>
      </div>
    </LayoutGroup>
  )
}

export default InteractiveHeroShowcase
