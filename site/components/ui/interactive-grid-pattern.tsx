"use client"

import * as React from "react"
import "./interactive-grid-pattern.css"
import { useReducedMotion } from "motion/react"

export interface InteractiveGridPatternProps {
  /** Number of grid columns. Defaults to 12. */
  columns?: number
  /** Number of grid rows. Defaults to 6. */
  rows?: number
  /** Optional foreground content rendered over the grid. */
  children?: React.ReactNode
  className?: string
}

/**
 * Interactive Grid Pattern — Pure inline-SVG background matrix where cells
 * illuminate radially around the cursor and emit soft accent click ripples.
 */
export function InteractiveGridPattern({
  columns = 12,
  rows = 6,
  children,
  className = "",
}: InteractiveGridPatternProps) {
  const reduced = Boolean(useReducedMotion())
  const [hovered, setHovered] = React.useState<{ c: number; r: number } | null>(null)
  const [pulseCell, setPulseCell] = React.useState<{ c: number; r: number; tick: number } | null>(null)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const triggerPulse = (c: number, r: number) => {
    if (reduced) return
    window.clearTimeout(timerRef.current)
    setPulseCell((prev) => ({ c, r, tick: (prev?.tick ?? 0) + 1 }))
    timerRef.current = window.setTimeout(() => setPulseCell(null), 550)
  }

  const cells = React.useMemo(() => {
    const out: { c: number; r: number; key: string }[] = []
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < columns; c += 1) {
        out.push({ c, r, key: `${c}-${r}` })
      }
    }
    return out
  }, [columns, rows])

  const cellW = 28
  const viewW = columns * cellW
  const viewH = rows * cellW

  return (
    <div
      className={`rg-igp ${className}`.trim()}
      onMouseLeave={() => setHovered(null)}
    >
      <svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        preserveAspectRatio="xMidYMid slice"
        className="rg-igp__svg"
        aria-hidden="true"
      >
        {cells.map(({ c, r, key }) => {
          const dist = hovered ? Math.hypot(c - hovered.c, r - hovered.r) : 99
          const pulseDist = pulseCell ? Math.hypot(c - pulseCell.c, r - pulseCell.r) : 99
          const isHover = hovered?.c === c && hovered?.r === r
          const isPulse = pulseCell && pulseDist <= 1.6

          let opacity = 0
          if (!reduced) {
            if (isHover) opacity = 0.42
            else if (dist <= 1.5) opacity = 0.18
            else if (dist <= 2.4) opacity = 0.08
            if (isPulse) opacity = Math.max(opacity, pulseDist === 0 ? 0.65 : 0.28)
          }

          return (
            <rect
              key={key}
              x={c * cellW}
              y={r * cellW}
              width={cellW}
              height={cellW}
              className="rg-igp__cell"
              style={{
                fill: opacity > 0 ? "var(--igp-accent)" : "transparent",
                fillOpacity: opacity,
              }}
              onMouseEnter={() => setHovered({ c, r })}
              onClick={() => triggerPulse(c, r)}
            />
          )
        })}
      </svg>

      {children ? <div className="rg-igp__content">{children}</div> : null}
    </div>
  )
}

export default InteractiveGridPattern
