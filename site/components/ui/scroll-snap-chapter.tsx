"use client"

import * as React from "react"
import "./scroll-snap-chapter.css"
import { motion, useReducedMotion } from "motion/react"

export interface SnapChapter {
  id: string
  tag: string
  title: string
  copy: string
}

export interface ScrollSnapChapterProps {
  chapters?: SnapChapter[]
  className?: string
}

const DEFAULT_CHAPTERS: SnapChapter[] = [
  { id: "c1", tag: "Chapter 01", title: "Spatial Tokens", copy: "Semantic hairline rims adapt seamlessly across light and dark stages." },
  { id: "c2", tag: "Chapter 02", title: "Tuned Springs", copy: "Velocity-driven transitions replace rigid duration easings." },
  { id: "c3", tag: "Chapter 03", title: "Edge Ready", copy: "Self-contained stylesheets copy into any Next.js app in seconds." },
]

const ENTER_SPRING = { type: "spring", stiffness: 360, damping: 28, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Scroll-Snap Chapter Scroller — Full-pane scroll-snap chapter sections with
 * right-side dot navigation, keyboard paging, and crisp per-chapter entrances.
 */
export function ScrollSnapChapter({
  chapters = DEFAULT_CHAPTERS,
  className = "",
}: ScrollSnapChapterProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState(0)

  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el || el.clientHeight <= 0) return
    const idx = Math.round(el.scrollTop / el.clientHeight)
    setActive(Math.min(chapters.length - 1, Math.max(0, idx)))
  }

  const go = (idx: number) => {
    const clamped = Math.min(chapters.length - 1, Math.max(0, idx))
    setActive(clamped)
    const el = scrollerRef.current
    if (!el) return
    el.scrollTo({ top: clamped * el.clientHeight, behavior: reduced ? "auto" : "smooth" })
  }

  return (
    <div
      className={`rg-ssc ${className}`.trim()}
      tabIndex={0}
      aria-label="Scroll-snap chapters"
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "PageDown") {
          e.preventDefault()
          go(active + 1)
        } else if (e.key === "ArrowUp" || e.key === "PageUp") {
          e.preventDefault()
          go(active - 1)
        }
      }}
    >
      <div ref={scrollerRef} className="rg-ssc__viewport" onScroll={handleScroll}>
        {chapters.map((c, idx) => (
          <section key={c.id} className="rg-ssc__pane">
            <motion.div
              className="rg-ssc__inner"
              animate={
                reduced
                  ? undefined
                  : {
                      opacity: idx === active ? 1 : 0.35,
                      y: idx === active ? 0 : 8,
                    }
              }
              transition={reduced ? INSTANT : ENTER_SPRING}
            >
              <span className="rg-ssc__tag">{c.tag}</span>
              <h4 className="rg-ssc__title">{c.title}</h4>
              <p className="rg-ssc__copy">{c.copy}</p>
            </motion.div>
          </section>
        ))}
      </div>

      <div className="rg-ssc__dots" role="tablist" aria-label="Chapter index">
        {chapters.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={idx === active}
            aria-label={c.title}
            className="rg-ssc__dot"
            data-active={idx === active ? "on" : undefined}
            onClick={() => go(idx)}
          />
        ))}
      </div>
    </div>
  )
}

export default ScrollSnapChapter
