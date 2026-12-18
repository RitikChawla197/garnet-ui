"use client"

import * as React from "react"
import "./marquee-wall.css"
import { Marquee } from "@/components/ui/marquee"

export interface MarqueeWallProps {
  /** Tiles to distribute across the columns, round-robin. */
  items: React.ReactNode[]
  /** Number of columns. Defaults to 2. */
  columns?: number
  /** Loop duration in seconds for the first column. Defaults to 26. */
  speed?: number
  /**
   * Seconds added to each successive column, so the columns drift apart
   * instead of locking into step. Defaults to 6.
   */
  stagger?: number
  /** Visible height of the wall. Defaults to 360. */
  height?: number | string
  /** Pixel gap between tiles and between columns. Defaults to 16. */
  gap?: number
  /** Pause every column at once on hover or keyboard focus. Defaults to true. */
  pauseOnHover?: boolean
  /** Soft gradient fade at the top and bottom edges. Defaults to true. */
  fadeEdges?: boolean
  className?: string
}

/**
 * Marquee Wall — columns of tiles scrolling vertically in opposing directions.
 *
 * Each column is a vertical `Marquee`; the wall only distributes the tiles,
 * alternates direction and owns the hover pause, so hovering anywhere stops
 * the whole wall rather than one lane while its neighbours keep moving.
 */
export function MarqueeWall({
  items,
  columns = 2,
  speed = 26,
  stagger = 6,
  height = 360,
  gap = 16,
  pauseOnHover = true,
  fadeEdges = true,
  className = "",
}: MarqueeWallProps) {
  const colCount = Math.max(1, Math.floor(columns))

  // Round-robin, so a short list still fills every column.
  const lanes = React.useMemo(() => {
    const out: React.ReactNode[][] = Array.from({ length: colCount }, () => [])
    items.forEach((item, i) => out[i % colCount].push(item))
    return out
  }, [items, colCount])

  const style: React.CSSProperties = {
    ["--mqw-gap" as string]: `${gap}px`,
    height: typeof height === "number" ? `${height}px` : height,
  }

  return (
    <div
      className={`rg-mqw ${className}`.trim()}
      data-pause={pauseOnHover ? "on" : undefined}
      style={style}
    >
      {lanes.map((lane, col) => (
        <div key={col} className="rg-mqw__col" data-col={col}>
          <Marquee
            orientation="vertical"
            height="100%"
            speed={speed + stagger * col}
            reverse={col % 2 === 1}
            gap={gap}
            fadeEdges={fadeEdges}
            // the wall owns the pause so every column stops together
            pauseOnHover={false}
          >
            {lane.map((item, i) => (
              <div className="rg-mqw__item" key={i}>
                {item}
              </div>
            ))}
          </Marquee>
        </div>
      ))}
    </div>
  )
}

export default MarqueeWall
