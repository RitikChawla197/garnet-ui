"use client"

import * as React from "react"
import "./number-ticker.css"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"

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
  /** Animation duration in seconds (scales odometer spring responsiveness). Defaults to 1.1. */
  duration?: number
  /** Wait until scrolled into view before starting. Defaults to true. */
  triggerOnView?: boolean
  /** BCP 47 locale for grouping formatting. */
  locale?: string
  className?: string
}

interface CounterToken {
  key: string
  kind: "digit" | "mark"
  char: string
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const
const INSTANT = { duration: 0 } as const

function buildCounterTokens(
  num: number,
  formatter: Intl.NumberFormat,
): CounterToken[] {
  const parts = formatter.formatToParts(num)
  const decimalIdx = parts.findIndex((p) => p.type === "decimal")
  const intParts = decimalIdx === -1 ? parts : parts.slice(0, decimalIdx)
  const fracParts = decimalIdx === -1 ? [] : parts.slice(decimalIdx)

  const intTokens: CounterToken[] = []
  let intDigitPos = 0
  let markPos = 0

  for (let i = intParts.length - 1; i >= 0; i -= 1) {
    const part = intParts[i]
    const chars = Array.from(part.value)
    for (let j = chars.length - 1; j >= 0; j -= 1) {
      const ch = chars[j]
      if (part.type === "integer" && /\d/.test(ch)) {
        intTokens.unshift({ key: `int-${intDigitPos}`, kind: "digit", char: ch })
        intDigitPos += 1
      } else {
        intTokens.unshift({ key: `im-${part.type}-${markPos}`, kind: "mark", char: ch })
        markPos += 1
      }
    }
  }

  const fracTokens: CounterToken[] = []
  let fracDigitPos = 0
  let fracMarkPos = 0

  for (const part of fracParts) {
    const chars = Array.from(part.value)
    for (const ch of chars) {
      if (part.type === "fraction" && /\d/.test(ch)) {
        fracTokens.push({ key: `frac-${fracDigitPos}`, kind: "digit", char: ch })
        fracDigitPos += 1
      } else {
        fracTokens.push({ key: `fm-${part.type}-${fracMarkPos}`, kind: "mark", char: ch })
        fracMarkPos += 1
      }
    }
  }

  return [...intTokens, ...fracTokens]
}

interface OdometerDigitProps {
  digit: number
  stiffness: number
  damping: number
  reduced: boolean
}

function OdometerDigit({ digit, stiffness, damping, reduced }: OdometerDigitProps) {
  return (
    <motion.span
      className="rg-nt__window"
      data-slot="animated-counter-digit"
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, width: 0 }}
      animate={{ opacity: 1, width: "1ch" }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, width: 0 }}
      transition={reduced ? INSTANT : { type: "spring", stiffness: 420, damping: 32 }}
    >
      <span className="rg-nt__spacer">{digit}</span>
      <motion.span
        className="rg-nt__strip"
        initial={reduced ? false : { y: "0%" }}
        animate={{ y: `-${digit * 10}%` }}
        transition={reduced ? INSTANT : { type: "spring", stiffness, damping, mass: 0.85 }}
      >
        {DIGITS.map((d) => (
          <span key={d} className="rg-nt__cell">
            {d}
          </span>
        ))}
      </motion.span>
    </motion.span>
  )
}

/**
 * Number Ticker — Mechanical odometer digit wheel with vertical depth mask
 * fade, dynamic digit slot transitions, and Intl locale formatting.
 */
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
  const reduce = Boolean(useReducedMotion())
  const [activeValue, setActiveValue] = React.useState(() =>
    triggerOnView ? from : from !== value ? from : value,
  )

  React.useEffect(() => {
    const shouldStart = triggerOnView ? inView : true
    if (!shouldStart) return
    if (reduce) {
      setActiveValue(value)
      return
    }
    const id = window.requestAnimationFrame(() => setActiveValue(value))
    return () => window.cancelAnimationFrame(id)
  }, [value, inView, triggerOnView, reduce])

  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [locale, decimals],
  )

  const tokens = React.useMemo(
    () => buildCounterTokens(Number(activeValue.toFixed(decimals)), formatter),
    [activeValue, decimals, formatter],
  )

  // Map duration to odometer spring stiffness/damping (default 1.1s -> ~260/28)
  const speedRatio = 1.1 / Math.max(0.35, duration)
  const stiffness = Math.round(Math.min(540, Math.max(150, 260 * speedRatio)))
  const damping = Math.round(Math.min(40, Math.max(20, 28 * Math.sqrt(speedRatio))))

  return (
    <span
      ref={ref}
      className={`rg-nt ${className}`.trim()}
      data-slot="animated-counter"
      aria-label={`${prefix}${formatter.format(value)}${suffix}`}
    >
      {prefix ? (
        <span className="rg-nt__mark" data-slot="animated-counter-mark" aria-hidden="true">
          {prefix}
        </span>
      ) : null}

      <span className="rg-nt__digits" aria-hidden="true">
        <AnimatePresence initial={false} mode="popLayout">
          {tokens.map((tok) =>
            tok.kind === "digit" ? (
              <OdometerDigit
                key={tok.key}
                digit={Number(tok.char)}
                stiffness={stiffness}
                damping={damping}
                reduced={reduce}
              />
            ) : (
              <motion.span
                key={tok.key}
                className="rg-nt__mark"
                data-slot="animated-counter-mark"
                initial={reduce ? false : { opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, width: 0 }}
                transition={reduce ? INSTANT : { type: "spring", stiffness: 420, damping: 32 }}
              >
                {tok.char}
              </motion.span>
            ),
          )}
        </AnimatePresence>
      </span>

      {suffix ? (
        <span className="rg-nt__mark" data-slot="animated-counter-mark" aria-hidden="true">
          {suffix}
        </span>
      ) : null}
    </span>
  )
}

export default NumberTicker
