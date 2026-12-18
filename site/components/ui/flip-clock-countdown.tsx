"use client"

import * as React from "react"
import "./flip-clock-countdown.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds"

const ALL_UNITS: CountdownUnit[] = ["days", "hours", "minutes", "seconds"]

const DEFAULT_LABELS: Record<CountdownUnit, string> = {
  days: "Days",
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
}

const DIVISOR: Record<CountdownUnit, number> = {
  days: 86_400_000,
  hours: 3_600_000,
  minutes: 60_000,
  seconds: 1_000,
}

const MODULO: Record<CountdownUnit, number> = {
  days: Infinity,
  hours: 24,
  minutes: 60,
  seconds: 60,
}

export interface FlipClockCountdownProps {
  /** The instant counted down to. A string or number is passed to `new Date`. */
  to: Date | string | number
  /** Which units to show, largest first. Defaults to all four. */
  units?: CountdownUnit[]
  labels?: Partial<Record<CountdownUnit, string>>
  /** Fired once, when the clock reaches zero. */
  onComplete?: () => void
  /** Replaces the clock once the target has passed. */
  completeLabel?: string
  /** Digit card height in pixels; everything else scales from it. Defaults to 72. */
  size?: number
  className?: string
}

function unitValue(ms: number, unit: CountdownUnit) {
  const raw = Math.floor(ms / DIVISOR[unit])
  return MODULO[unit] === Infinity ? raw : raw % MODULO[unit]
}

/** One flapping digit. The card keeps its box; only the glyph turns over. */
function Digit({ value, reduced }: { value: string; reduced: boolean }) {
  return (
    <span className="rg-fcc__digit">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          className="rg-fcc__glyph"
          initial={reduced ? { opacity: 0 } : { rotateX: 90, opacity: 0, y: "-28%" }}
          animate={reduced ? { opacity: 1 } : { rotateX: 0, opacity: 1, y: "0%" }}
          exit={reduced ? { opacity: 0 } : { rotateX: -90, opacity: 0, y: "28%" }}
          transition={
            reduced
              ? { duration: 0.12 }
              : { type: "spring", stiffness: 520, damping: 34, mass: 0.6 }
          }
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function FlipClockCountdown({
  to,
  units = ALL_UNITS,
  labels,
  onComplete,
  completeLabel = "We're live",
  size = 72,
  className = "",
}: FlipClockCountdownProps) {
  const reduced = Boolean(useReducedMotion())
  const target = React.useMemo(() => new Date(to).getTime(), [to])

  // Resolved after mount so server and client markup agree.
  const [remaining, setRemaining] = React.useState<number | null>(null)
  const fired = React.useRef(false)

  React.useEffect(() => {
    if (!Number.isFinite(target)) {
      setRemaining(0)
      return
    }
    const tick = () => {
      const left = Math.max(0, target - Date.now())
      setRemaining(left)
      if (left === 0 && !fired.current) {
        fired.current = true
        onComplete?.()
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [target, onComplete])

  const shown = units.length ? units : ALL_UNITS
  const done = remaining === 0
  const resolved = remaining !== null
  const text = { ...DEFAULT_LABELS, ...labels }

  if (done && completeLabel) {
    return (
      <div className={`rg-fcc rg-fcc--done ${className}`.trim()} style={{ "--fcc-size": `${size}px` } as React.CSSProperties}>
        <motion.span
          className="rg-fcc__done"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, filter: "blur(6px)" }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={reduced ? { duration: 0.15 } : { type: "spring", stiffness: 300, damping: 28 }}
        >
          {completeLabel}
        </motion.span>
      </div>
    )
  }

  return (
    <div
      className={`rg-fcc ${className}`.trim()}
      style={{ "--fcc-size": `${size}px` } as React.CSSProperties}
      role="timer"
      aria-live="off"
    >
      {shown.map((unit, i) => {
        const v = resolved ? unitValue(remaining as number, unit) : null
        const width = unit === "days" ? Math.max(2, String(v ?? 0).length) : 2
        const digits = v === null ? "–".repeat(width) : String(v).padStart(width, "0")

        return (
          <React.Fragment key={unit}>
            {i > 0 && (
              <span className="rg-fcc__sep" aria-hidden>
                <span />
                <span />
              </span>
            )}
            <div className="rg-fcc__unit">
              <div className="rg-fcc__cards">
                {digits.split("").map((d, idx) => (
                  <span className="rg-fcc__card" key={`${unit}-${idx}`}>
                    <Digit value={d} reduced={reduced} />
                    <span className="rg-fcc__hinge" aria-hidden />
                  </span>
                ))}
              </div>
              <span className="rg-fcc__label">{text[unit]}</span>
            </div>
          </React.Fragment>
        )
      })}
      <span className="rg-fcc__sr">
        {resolved
          ? shown.map((u) => `${unitValue(remaining as number, u)} ${text[u]}`).join(", ") + " remaining"
          : "Counting down"}
      </span>
    </div>
  )
}

export default FlipClockCountdown
