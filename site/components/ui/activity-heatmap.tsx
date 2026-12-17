"use client"

import * as React from "react"
import "./activity-heatmap.css"
import { motion, useReducedMotion } from "motion/react"

export interface ActivityHeatmapProps {
  cols?: number
  rows?: number
  title?: string
  className?: string
}

/**
 * Activity Heatmap Fill — Contribution matrix whose cells ripple-fill along a
 * diagonal wave on mount/replay with concise hover cell telemetry.
 */
export function ActivityHeatmap({
  cols = 14,
  rows = 5,
  title = "Activity",
  className = "",
}: ActivityHeatmapProps) {
  const reduced = Boolean(useReducedMotion())
  const [runId, setRunId] = React.useState(0)
  const [hovered, setHovered] = React.useState<{ idx: number; level: number } | null>(null)

  const cells = React.useMemo(() => {
    const out: { idx: number; col: number; row: number; level: number }[] = []
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const hash = (c * 17 + r * 31 + runId * 7) % 11
        const level = hash < 3 ? 0 : hash < 6 ? 1 : hash < 8 ? 2 : hash < 10 ? 3 : 4
        out.push({ idx: c * rows + r, col: c, row: r, level })
      }
    }
    return out
  }, [cols, rows, runId])

  return (
    <div className={`rg-ahm ${className}`.trim()}>
      <div className="rg-ahm__head">
        <span className="rg-ahm__title">{title}</span>
        <span className="rg-ahm__readout">
          {hovered ? `Day ${hovered.idx + 1} · ${hovered.level * 3} events` : "90d window"}
        </span>
        <button
          type="button"
          className="rg-ahm__replay"
          onClick={() => setRunId((n) => n + 1)}
        >
          Replay ↻
        </button>
      </div>

      <div
        className="rg-ahm__grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
        onMouseLeave={() => setHovered(null)}
      >
        {cells.map((cell) => (
          <motion.button
            key={`${runId}-${cell.idx}`}
            type="button"
            className="rg-ahm__cell"
            data-level={cell.level}
            aria-label={`Day ${cell.idx + 1}: level ${cell.level}`}
            initial={reduced ? undefined : { opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={
              reduced
                ? { duration: 0 }
                : {
                    delay: (cell.col + cell.row) * 0.022,
                    duration: 0.24,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
            onMouseEnter={() => setHovered(cell)}
            onFocus={() => setHovered(cell)}
          />
        ))}
      </div>
    </div>
  )
}

export default ActivityHeatmap
