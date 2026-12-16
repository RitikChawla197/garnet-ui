"use client"

import * as React from "react"
import "./number-ticker.css"
import { animate, useInView, useMotionValue, useReducedMotion } from "motion/react"

export interface NumberTickerProps {
  /** Target numeric value to count toward. */
  value: number
  /** Starting numeric value. Defaults to 0. */
  from?: number
  /** Number of decimal places to display. */
  decimals?: number
  /** Optional prefix (e.g. "$"). */
  prefix?: string
  /** Optional suffix (e.g. "%" or "ms"). */
  suffix?: string
  /** Animation duration in seconds. Defaults to 1.1. */
  duration?: number
  /** Wait until scrolled into view before starting. Defaults to true. */
  triggerOnView?: boolean
  /** BCP 47 locale for grouping formatting. */
  locale?: string
  className?: string
}

export function NumberTicker({
  value,
  from = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.1,
  triggerOnView = true,
  locale = "en-US",
  className = "",
}: NumberTickerProps) {
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const reduce = useReducedMotion()
  const mv = useMotionValue(from)
  const [display, setDisplay] = React.useState(from)

  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [locale, decimals],
  )

  React.useEffect(() => {
    const shouldStart = triggerOnView ? inView : true
    if (!shouldStart) return
    if (reduce) {
      mv.set(value)
      setDisplay(value)
      return
    }
    const controls = animate(mv, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    })
    return () => controls.stop()
  }, [value, duration, inView, triggerOnView, reduce, mv])

  return (
    <span ref={ref} className={`rg-nt ${className}`} aria-label={`${prefix}${formatter.format(value)}${suffix}`}>
      <span aria-hidden="true">
        {prefix}
        {formatter.format(Number(display.toFixed(decimals)))}
        {suffix}
      </span>
    </span>
  )
}

export default NumberTicker
