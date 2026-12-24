"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import "./stats-band.css"

export interface Stat {
  value: number
  /** Shown after the number: %, k, ms, + and so on. */
  suffix?: string
  prefix?: string
  /** What the number measures. Not a restatement of the number. */
  label: string
  /** Decimal places. The count-up respects this too. */
  decimals?: number
}

export interface StatsBandProps {
  stats?: Stat[]
  /** Milliseconds for the count. */
  duration?: number
  className?: string
}

const STATS: Stat[] = [
  { value: 267, label: "Components, all free" },
  { value: 0, label: "Runtime dependencies" },
  { value: 100, suffix: "%", label: "Keyboard operable" },
  { value: 4.2, suffix: "kb", decimals: 1, label: "Median component, gzipped" },
]

/**
 * Counts from zero to the value once, when the band is first seen. It takes
 * a timestamp from the animation frame rather than incrementing a counter,
 * so the number lands on exactly the right value regardless of frame rate -
 * an increment-per-frame count is how these end up reading 99 on a slow
 * machine and 101 on a fast one.
 */
function useCountUp(target: number, run: boolean, duration: number, decimals: number) {
  const reduce = useReducedMotion()
  const [value, setValue] = React.useState(reduce ? target : 0)

  React.useEffect(() => {
    if (reduce) {
      setValue(target)
      return
    }
    if (!run) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      /* Ease out, so it decelerates into the number instead of stopping. */
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(+(target * eased).toFixed(decimals))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, run, duration, decimals, reduce])

  return value
}

function StatCell({ stat, run, duration }: { stat: Stat; run: boolean; duration: number }) {
  const decimals = stat.decimals ?? 0
  const value = useCountUp(stat.value, run, duration, decimals)
  return (
    <div className="rg-sb__cell">
      {/* The whole figure is one live region update, not three, so a screen
          reader hears "4.2kb" rather than each part in turn. */}
      <p className="rg-sb__value">
        {stat.prefix}
        {value.toFixed(decimals)}
        {stat.suffix}
      </p>
      <p className="rg-sb__label">{stat.label}</p>
    </div>
  )
}

export function StatsBand({ stats = STATS, duration = 1100, className }: StatsBandProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [run, setRun] = React.useState(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setRun(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRun(true)
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} className={["rg-sb", className].filter(Boolean).join(" ")}>
      <div className="rg-sb__grid">
        {stats.map((s) => (
          <StatCell key={s.label} stat={s} run={run} duration={duration} />
        ))}
      </div>
    </section>
  )
}

export default StatsBand
