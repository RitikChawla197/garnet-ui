"use client"

import * as React from "react"
import "./sparkline.css"

export interface SparklineProps {
  values: number[]
  /** What the numbers are, for screen readers. Required - see below. */
  label: string
  width?: number
  height?: number
  /** Dots on the lowest and highest points. Default true. */
  showExtremes?: boolean
  /** Fill under the line. Default true. */
  area?: boolean
  format?: (n: number) => string
  className?: string
}

const VB_W = 100
const VB_H = 32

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


/**
 * A sparkline: a chart small enough to sit inline in a sentence or a table
 * cell, with no axes, labels or interaction.
 *
 * `label` is not optional because a sparkline is almost always the only
 * representation of its numbers on the page. Without it a screen reader
 * reaches a cell and finds nothing at all.
 */
export function Sparkline({
  values,
  label,
  width,
  height,
  showExtremes = true,
  area = true,
  format = (n) => String(Math.round(n * 100) / 100),
  className,
}: SparklineProps) {
  const rawId = React.useId()
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "")
  const gradId = `rg-sp-${uid}`
  const [wrapRef, shown] = useInView<HTMLSpanElement>()

  const n = values.length
  const min = n ? Math.min(...values) : 0
  const max = n ? Math.max(...values) : 0
  /* A flat series has a zero range. Dividing by it puts every point at
     NaN and the line disappears, so a flat series is drawn down the
     middle, which is what it means. */
  const span = max - min || 1
  const flat = max === min

  const x = (i: number) => (n <= 1 ? VB_W / 2 : (i / (n - 1)) * VB_W)
  const y = (v: number) => {
    if (flat) return VB_H / 2
    /* Inset by the stroke's half-width so the extremes are not clipped
       by the viewBox edge. */
    const pad = 3
    return VB_H - pad - ((v - min) / span) * (VB_H - pad * 2)
  }

  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join(" ")
  const fill = n
    ? `${line} L${x(n - 1).toFixed(2)} ${VB_H} L${x(0).toFixed(2)} ${VB_H} Z`
    : ""

  const minI = values.indexOf(min)
  const maxI = values.indexOf(max)

  return (
    <span
      ref={wrapRef}
      data-shown={shown || undefined}
      className={["rg-sp", className].filter(Boolean).join(" ")}
      style={{
        width: width ? `${width}px` : undefined,
        height: height ? `${height}px` : undefined,
      }}
    >
      <svg
        className="rg-sp__svg"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        /* The box is stretched to whatever space it is given, which is the
           whole point of a sparkline - and the reason every stroke below
           sets vector-effect. */
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="rg-sp__stop0" />
            <stop offset="100%" className="rg-sp__stop1" />
          </linearGradient>
        </defs>

        {area && n > 1 ? <path className="rg-sp__area" d={fill} fill={`url(#${gradId})`} /> : null}
        {n ? <path className="rg-sp__line" d={line} pathLength={1} /> : null}

        {showExtremes && n > 1 && !flat ? (
          <>
            <circle className="rg-sp__dot" data-kind="min" cx={x(minI)} cy={y(min)} r={2.4} />
            <circle className="rg-sp__dot" data-kind="max" cx={x(maxI)} cy={y(max)} r={2.4} />
          </>
        ) : null}
      </svg>

      {/* The figures themselves, for anything that is not looking at it. */}
      <span className="rg-sr">
        {label}: {n ? `${n} points, from ${format(min)} to ${format(max)}, ending at ${format(values[n - 1])}.` : "no data."}
      </span>
    </span>
  )
}
