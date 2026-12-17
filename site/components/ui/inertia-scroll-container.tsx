"use client"

import * as React from "react"
import "./inertia-scroll-container.css"
import { useReducedMotion } from "motion/react"

export interface InertiaScrollContainerProps {
  /** Damping factor between 0.04 (heavy) and 0.35 (snappy). Defaults to 0.1. */
  damping?: number
  onProgress?: (damped: number, raw: number) => void
  className?: string
}

const ITEMS = [
  { id: "01", label: "Lerped frame interpolation" },
  { id: "02", label: "Momentum tail settling" },
  { id: "03", label: "Sub-pixel damped progress" },
  { id: "04", label: "Zero external scroll dependency" },
  { id: "05", label: "Reduced motion immediate snap" },
]

/**
 * Inertia Scroll Container — Smoothly damps raw scroll positions via rAF
 * linear interpolation, exposing a jitter-free scroll progress value.
 */
export function InertiaScrollContainer({
  damping = 0.1,
  onProgress,
  className = "",
}: InertiaScrollContainerProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const rawRef = React.useRef(0)
  const dampedRef = React.useRef(0)
  const [readout, setReadout] = React.useState({ raw: 0, damped: 0 })

  const handleScroll = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    rawRef.current = el.scrollTop / max
    if (reduced) {
      dampedRef.current = rawRef.current
      setReadout({ raw: rawRef.current, damped: dampedRef.current })
      onProgress?.(dampedRef.current, rawRef.current)
    }
  }, [onProgress, reduced])

  React.useEffect(() => {
    if (reduced) return
    let raf = 0
    const tick = () => {
      const diff = rawRef.current - dampedRef.current
      if (Math.abs(diff) > 0.0005) {
        dampedRef.current += diff * damping
        setReadout({ raw: rawRef.current, damped: dampedRef.current })
        onProgress?.(dampedRef.current, rawRef.current)
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [damping, onProgress, reduced])

  const jumpEnd = () => {
    const el = scrollRef.current
    if (!el) return
    const atEnd = el.scrollTop >= el.scrollHeight - el.clientHeight - 8
    el.scrollTo({ top: atEnd ? 0 : el.scrollHeight })
  }

  return (
    <div className={`rg-isc ${className}`.trim()}>
      <div className="rg-isc__head">
        <span className="rg-isc__meta">
          Raw {Math.round(readout.raw * 100)}% · Damped {Math.round(readout.damped * 100)}%
        </span>
        <button type="button" className="rg-isc__jump" onClick={jumpEnd}>
          {readout.raw > 0.8 ? "Top ↑" : "Scroll ↓"}
        </button>
      </div>

      <div className="rg-isc__tracks" aria-hidden="true">
        <div className="rg-isc__track">
          <div className="rg-isc__bar rg-isc__bar--raw" style={{ transform: `scaleX(${readout.raw})` }} />
        </div>
        <div className="rg-isc__track">
          <div className="rg-isc__bar rg-isc__bar--damped" style={{ transform: `scaleX(${readout.damped})` }} />
        </div>
      </div>

      <div ref={scrollRef} className="rg-isc__viewport" onScroll={handleScroll}>
        <div className="rg-isc__list">
          {ITEMS.map((item) => (
            <div key={item.id} className="rg-isc__row">
              <span className="rg-isc__idx">{item.id}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default InertiaScrollContainer
