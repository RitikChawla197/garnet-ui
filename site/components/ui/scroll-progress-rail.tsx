"use client"

import * as React from "react"
import "./scroll-progress-rail.css"
import { motion, useReducedMotion } from "motion/react"

export interface RailDocSection {
  id: string
  title: string
  excerpt: string
}

export interface ScrollProgressRailProps {
  sections?: RailDocSection[]
  className?: string
}

const DEFAULT_SECTIONS: RailDocSection[] = [
  { id: "r1", title: "Introduction", excerpt: "Lightweight tokenized components copied straight into your repository." },
  { id: "r2", title: "Motion Specs", excerpt: "Optical unblur swaps paired with physical springs tuned per interaction." },
  { id: "r3", title: "Governance", excerpt: "Policy gates, approval checks, and live latency traceability built in." },
]

/**
 * Scroll Progress Rail — Document reading-progress bar with interactive
 * section markers that track reading position and jump directly on click.
 */
export function ScrollProgressRail({
  sections = DEFAULT_SECTIONS,
  className = "",
}: ScrollProgressRailProps) {
  const reduced = Boolean(useReducedMotion())
  const docRef = React.useRef<HTMLDivElement>(null)
  const itemRefs = React.useRef<(HTMLElement | null)[]>([])
  const [pct, setPct] = React.useState(0)
  const [active, setActive] = React.useState(0)

  const sync = () => {
    const el = docRef.current
    if (!el) return
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    const p = Math.min(1, Math.max(0, el.scrollTop / max))
    setPct(p)
    setActive(Math.min(sections.length - 1, Math.round(p * (sections.length - 1))))
  }

  const jump = (idx: number) => {
    setActive(idx)
    const target = itemRefs.current[idx]
    const scroller = docRef.current
    if (target && scroller) {
      scroller.scrollTo({ top: target.offsetTop - 8, behavior: reduced ? "auto" : "smooth" })
    }
  }

  return (
    <div className={`rg-prl ${className}`.trim()}>
      <div className="rg-prl__rail">
        <div className="rg-prl__track" aria-hidden="true">
          <motion.div
            className="rg-prl__fill"
            animate={{ scaleX: pct }}
            transition={reduced ? { duration: 0 } : { duration: 0.14 }}
          />
        </div>
        <div className="rg-prl__markers">
          {sections.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className="rg-prl__mark"
              data-active={idx === active ? "on" : undefined}
              onClick={() => jump(idx)}
            >
              {s.title}
            </button>
          ))}
          <span className="rg-prl__pct">{Math.round(pct * 100)}%</span>
        </div>
      </div>

      <div ref={docRef} className="rg-prl__doc" onScroll={sync}>
        {sections.map((s, idx) => (
          <section
            key={s.id}
            ref={(el) => {
              itemRefs.current[idx] = el
            }}
            className="rg-prl__sec"
          >
            <h4>{s.title}</h4>
            <p>{s.excerpt}</p>
          </section>
        ))}
      </div>
    </div>
  )
}

export default ScrollProgressRail
