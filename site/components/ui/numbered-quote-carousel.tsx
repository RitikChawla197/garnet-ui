"use client"

import * as React from "react"
import "./numbered-quote-carousel.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface QuoteSlide {
  id: string
  quote: string
  author: string
  role: string
  company: string
  initials?: string
}

export interface NumberedQuoteCarouselProps {
  slides?: QuoteSlide[]
  intervalMs?: number
  autoPlay?: boolean
  className?: string
}

const DEFAULT_SLIDES: QuoteSlide[] = [
  {
    id: "q1",
    quote: "Solaris replaced three fragile triage scripts with deterministic multi-agent handoffs.",
    author: "Elena Vance",
    role: "VP Engineering",
    company: "Northstar Ops",
    initials: "EV",
  },
  {
    id: "q2",
    quote: "Our enterprise review passed in forty-eight hours with full schema and audit trace proof.",
    author: "Marcus Chen",
    role: "Head of Platform",
    company: "Arcadia Cloud",
    initials: "MC",
  },
  {
    id: "q3",
    quote: "We cut escalation latency by 64% while keeping a human-in-the-loop gate on payouts.",
    author: "Nadia Alver",
    role: "Director of Support",
    company: "MetricFlow",
    initials: "NA",
  },
]

const INSTANT = { duration: 0 } as const
const TRACK_SPRING = { type: "spring", duration: 0.18, bounce: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * Numbered Quote Carousel — Auto-advancing 01 / 02 / 03 testimonial spotlight
 * with animated progress rail, inline monogram badge, and blur-to-focus swaps.
 */
export function NumberedQuoteCarousel({
  slides = DEFAULT_SLIDES,
  intervalMs = 4200,
  autoPlay = true,
  className = "",
}: NumberedQuoteCarouselProps) {
  const reduced = Boolean(useReducedMotion())
  const id = React.useId()
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)

  const count = slides.length
  const safeIndex = count > 0 ? index % count : 0
  const current = slides[safeIndex]

  React.useEffect(() => {
    if (!autoPlay || paused || reduced || count <= 1) return
    const timer = window.setInterval(() => {
      setIndex((cur) => (cur + 1) % count)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [autoPlay, paused, reduced, count, intervalMs])

  if (!current) return null

  return (
    <LayoutGroup id={`rg-nqc-${id}`}>
      <div
        className={`rg-nqc ${className}`.trim()}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="rg-nqc__grid-bg" aria-hidden="true" />

        <div className="rg-nqc__top">
          <div className="rg-nqc__nums" role="tablist" aria-label="Testimonials">
            {slides.map((slide, idx) => {
              const active = idx === safeIndex
              const numLabel = String(idx + 1).padStart(2, "0")
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className="rg-nqc__num"
                  data-active={active ? "on" : undefined}
                  onClick={() => setIndex(idx)}
                >
                  {active ? (
                    <motion.span
                      layoutId={`${id}-nqc-pill`}
                      transition={reduced ? INSTANT : TRACK_SPRING}
                      className="rg-nqc__num-bg"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="rg-nqc__num-lbl">{numLabel}</span>
                </button>
              )
            })}
          </div>

          <span className="rg-nqc__company">{current.company}</span>
        </div>

        <div className="rg-nqc__rail" aria-hidden="true">
          <motion.span
            key={`${safeIndex}-${paused}`}
            className="rg-nqc__rail-fill"
            initial={{ scaleX: autoPlay && !paused && !reduced ? 0 : 1 }}
            animate={{ scaleX: 1 }}
            transition={
              autoPlay && !paused && !reduced
                ? { duration: intervalMs / 1000, ease: "linear" }
                : INSTANT
            }
          />
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.blockquote
            key={current.id}
            className="rg-nqc__body"
            initial={reduced ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { y: -6, opacity: 0, filter: "blur(4px)" }}
            transition={reduced ? INSTANT : SWAP_SPRING}
          >
            <p className="rg-nqc__quote">“{current.quote}”</p>
            <footer className="rg-nqc__foot">
              <span className="rg-nqc__avatar" aria-hidden="true">
                {current.initials ??
                  current.author
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)}
              </span>
              <div className="rg-nqc__who">
                <strong className="rg-nqc__author">{current.author}</strong>
                <span className="rg-nqc__role">
                  {current.role} · {current.company}
                </span>
              </div>
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}

export default NumberedQuoteCarousel
