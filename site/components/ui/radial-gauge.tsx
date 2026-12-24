"use client"

import * as React from "react"
import "./radial-gauge.css"

export interface RadialGaugeProps {
  value: number
  min?: number
  max?: number
  label: string
  /** Degrees of arc. 270 leaves a gap at the bottom. Default 270. */
  sweep?: number
  size?: number
  thickness?: number
  format?: (n: number) => string
  /** Shown under the value. */
  caption?: string
  className?: string
}

/* Entrance animation gate. Inlined rather than imported so the chart stays
   a single file with no dependency, which is the whole point of these.
   Falls open: if IntersectionObserver is missing the chart simply shows. */
function useInView<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = React.useRef<T | null>(null)
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: "-30px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, shown]
}

/** 0 degrees at twelve o'clock, clockwise. */
function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

/**
 * An arc as a path, not a dash-offset circle.
 *
 * The usual implementation strokes a full circle and hides part of it with
 * stroke-dasharray, which means working out the circumference - and for a
 * gauge that is only part of a circle, the fraction of that circumference
 * the sweep covers. Getting that second step slightly wrong is why so many
 * gauges read a few percent off at the ends. An arc path has no
 * circumference arithmetic in it at all.
 */
function arcPath(cx: number, cy: number, r: number, from: number, to: number) {
  const [x1, y1] = polar(cx, cy, r, from)
  const [x2, y2] = polar(cx, cy, r, to)
  const large = Math.abs(to - from) > 180 ? 1 : 0
  return `M${x1.toFixed(3)} ${y1.toFixed(3)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}`
}

export function RadialGauge({
  value,
  min = 0,
  max = 100,
  label,
  sweep = 270,
  size = 180,
  thickness = 14,
  format = (n) => String(Math.round(n)),
  caption,
  className,
}: RadialGaugeProps) {
  const [figRef, shown] = useInView<HTMLElement>()

  /* The number counts up with the arc. Starts at the real value so the
     server renders the right text and hydration matches, then a layout
     effect - which runs before the browser paints - drops it to the floor
     so there is no flash of the final figure first. */
  const [display, setDisplay] = React.useState(value)
  const reducedRef = React.useRef(false)
  React.useLayoutEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!reducedRef.current) setDisplay(min)
  }, [min])
  React.useEffect(() => {
    if (!shown) return
    if (reducedRef.current) {
      setDisplay(value)
      return
    }
    const from = display
    const t0 = performance.now()
    const DUR = 900
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / DUR)
      /* Same easing curve as the arc, so the number and the sweep stay
         locked together rather than drifting apart. */
      const e = 1 - Math.pow(1 - t, 3)
      setDisplay(from + (value - from) * e)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, value])

  const span = max - min || 1
  /* Clamped, so a value past the end wraps nothing and a value below the
     start does not draw backwards. */
  const frac = Math.min(1, Math.max(0, (value - min) / span))

  const cx = size / 2
  const cy = size / 2
  const r = (size - thickness) / 2 - 1
  const start = -sweep / 2
  const end = start + sweep * frac

  return (
    <figure ref={figRef} data-shown={shown || undefined} className={["rg-rg", className].filter(Boolean).join(" ")} style={{ width: size }}>
      <div className="rg-rg__wrap" style={{ height: size }}>
        <svg
          className="rg-rg__svg"
          viewBox={`0 0 ${size} ${size}`}
          /* role="meter" is the correct semantic and carries the value
             without needing a visually hidden duplicate of it. */
          role="meter"
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={`${format(value)}${caption ? ` ${caption}` : ""}`}
          aria-label={label}
        >
          <path
            className="rg-rg__track"
            d={arcPath(cx, cy, r, start, start + sweep)}
            strokeWidth={thickness}
          />
          {/* A zero-length path with a round cap renders nothing in some
              browsers and a stray dot in others. At exactly zero the arc
              is simply not drawn, so every browser agrees. */}
          {frac > 0 ? (
            <path
              className="rg-rg__value"
              d={arcPath(cx, cy, r, start, end)}
              strokeWidth={thickness}
              pathLength={1}
            />
          ) : null}
        </svg>

        <div className="rg-rg__center">
          <strong className="rg-rg__num">{format(display)}</strong>
          {caption ? <span className="rg-rg__cap">{caption}</span> : null}
        </div>
      </div>
      <figcaption className="rg-rg__label">{label}</figcaption>
    </figure>
  )
}
