"use client"

import * as React from "react"
import "./live-value-pulse.css"
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react"

export interface LiveValuePulseProps {
  label: string
  value: number
  prefix?: string
  suffix?: string
  unit?: string
  decimals?: number
  /** "delta" colors up=emerald/down=rose; "accent" uses theme accent for pulses. */
  trendTone?: "delta" | "accent"
  pulseDurationMs?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * Live Value Pulse — Real-time telemetry readout that smoothly counts to new
 * arriving values and emits a brief specular pulse + directional delta badge.
 */
export function LiveValuePulse({
  label,
  value,
  prefix = "",
  suffix = "",
  unit,
  decimals = 0,
  trendTone = "delta",
  pulseDurationMs = 900,
  className = "",
}: LiveValuePulseProps) {
  const reduced = Boolean(useReducedMotion())
  const mv = useMotionValue(value)
  const prevRef = React.useRef(value)
  const [display, setDisplay] = React.useState(value)
  const [delta, setDelta] = React.useState<{ amount: number; tick: number } | null>(null)
  const [pulsing, setPulsing] = React.useState<"up" | "down" | null>(null)

  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [decimals],
  )

  React.useEffect(() => {
    const prev = prevRef.current
    if (prev === value) return

    const diff = value - prev
    const dir: "up" | "down" = diff >= 0 ? "up" : "down"
    prevRef.current = value
    setDelta((d) => ({ amount: diff, tick: (d?.tick ?? 0) + 1 }))
    setPulsing(dir)

    const timer = window.setTimeout(() => setPulsing(null), pulseDurationMs)

    if (reduced) {
      mv.set(value)
      setDisplay(value)
      return () => window.clearTimeout(timer)
    }

    const controls = animate(mv, value, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    })

    return () => {
      controls.stop()
      window.clearTimeout(timer)
    }
  }, [value, mv, reduced, pulseDurationMs])

  const tone =
    trendTone === "accent"
      ? "accent"
      : delta && delta.amount < 0
        ? "down"
        : "up"

  const formattedDelta = delta
    ? `${delta.amount >= 0 ? "+" : ""}${formatter.format(delta.amount)}${suffix}`
    : null

  return (
    <div
      className={`rg-lvp ${className}`}
      data-pulse={pulsing ?? undefined}
      data-tone={tone}
    >
      <div className="rg-lvp__head">
        <span className="rg-lvp__label-wrap">
          <span className="rg-lvp__dot-wrap" aria-hidden="true">
            <span className="rg-lvp__dot" />
            {pulsing && !reduced ? (
              <motion.span
                key={delta?.tick}
                className="rg-lvp__ring"
                initial={{ scale: 0.9, opacity: 0.75 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />
            ) : null}
          </span>
          <span className="rg-lvp__label">{label}</span>
        </span>

        <AnimatePresence mode="popLayout" initial={false}>
          {formattedDelta ? (
            <motion.span
              key={delta?.tick}
              className="rg-lvp__delta"
              data-tone={tone}
              initial={reduced ? false : { y: 5, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { y: -5, opacity: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SWAP_SPRING}
            >
              {formattedDelta}
            </motion.span>
          ) : (
            <span className="rg-lvp__live">LIVE</span>
          )}
        </AnimatePresence>
      </div>

      <div className="rg-lvp__val-row">
        <span className="rg-lvp__value" aria-live="polite">
          {prefix}
          {formatter.format(display)}
          {suffix}
        </span>
        {unit ? <span className="rg-lvp__unit">{unit}</span> : null}
      </div>
    </div>
  )
}

export default LiveValuePulse
