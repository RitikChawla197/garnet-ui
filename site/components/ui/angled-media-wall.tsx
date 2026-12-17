"use client"

import * as React from "react"
import "./angled-media-wall.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface MediaWallTile {
  id: string
  title: string
  tag?: string
  accent?: string
  /** Optional poster/thumbnail image URL. */
  image?: string
}

export interface AngledMediaWallProps {
  /** Tiles distributed across alternating angled continuous rows. */
  tiles: MediaWallTile[]
  /** Diagonal tilt in degrees (e.g. -11). Defaults to -11. */
  angle?: number
  /** Number of angled marquee rows (2 or 3). Defaults to 3. */
  rows?: 2 | 3
  /** Row loop duration in seconds. Defaults to 30. */
  durationSec?: number
  /** Minimal eyebrow label in centerpiece. */
  eyebrow?: string
  /** Minimal centerpiece headline. */
  title?: string
  /** Callback invoked when a tile is clicked. */
  onSelectTile?: (tile: MediaWallTile) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Angled Media Wall — Borderless diagonal marquee dissolving via radial mask
 * with bare centerpiece typography and minimal pause-motion toggle.
 */
export function AngledMediaWall({
  tiles,
  angle = -11,
  rows = 3,
  durationSec = 30,
  eyebrow = "Showcase Wall",
  title = "Garnet Primitives",
  onSelectTile,
  className = "",
}: AngledMediaWallProps) {
  const reduced = Boolean(useReducedMotion())
  const [paused, setPaused] = React.useState(false)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  const rowGroups = React.useMemo(() => {
    const safeTiles = tiles.length
      ? tiles
      : [
          { id: "t1", title: "Dock", tag: "Motion" },
          { id: "t2", title: "Branch", tag: "HUD" },
          { id: "t3", title: "Globe", tag: "WebGL" },
        ]
    const out: MediaWallTile[][] = Array.from({ length: rows }, () => [])
    safeTiles.forEach((tile, idx) => {
      out[idx % rows].push(tile)
    })
    return out.map((group) => {
      const base =
        group.length >= 4
          ? group
          : [...group, ...safeTiles.slice(0, 4 - group.length)]
      return [...base, ...base]
    })
  }, [rows, tiles])

  const selectedTile = tiles.find((t) => t.id === selectedId) ?? null
  const isPaused = paused || reduced

  return (
    <div
      className={`rg-amw ${className}`.trim()}
      data-paused={isPaused ? "on" : undefined}
    >
      {/* Minimal typographic header + motion control */}
      <div className="rg-amw__head">
        <div className="rg-amw__head-left">
          {eyebrow ? <span className="rg-amw__eyebrow">{eyebrow}</span> : null}
          <div className="rg-amw__title-slot">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={selectedTile ? selectedTile.id : "default"}
                className="rg-amw__title"
                initial={
                  reduced
                    ? false
                    : { opacity: 0, y: 4, filter: "blur(3px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: -4, filter: "blur(3px)" }
                }
                transition={reduced ? INSTANT : SWAP_SPRING}
              >
                {selectedTile
                  ? `${selectedTile.title}${selectedTile.tag ? ` · ${selectedTile.tag}` : ""}`
                  : title}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <motion.button
          type="button"
          className="rg-amw__pause"
          aria-label={paused ? "Resume backdrop" : "Pause backdrop"}
          aria-pressed={paused}
          disabled={reduced}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={PRESS_SPRING}
          onClick={() => setPaused((v) => !v)}
        >
          <span className="rg-amw__pause-dot" aria-hidden="true" />
          <span>{paused ? "Resume" : "Pause"}</span>
        </motion.button>
      </div>

      {/* Mask-faded tilted multi-row tracks dissolving cleanly into stage */}
      <div className="rg-amw__mask">
        <div
          className="rg-amw__plane"
          style={{ transform: `rotate(${angle}deg) scale(1.14)` }}
        >
          {rowGroups.map((rowTiles, rIdx) => {
            const reverse = rIdx % 2 === 1
            return (
              <div
                key={rIdx}
                className="rg-amw__row"
                data-dir={reverse ? "reverse" : "forward"}
                style={{
                  ["--amw-dur" as string]: `${durationSec + rIdx * 4}s`,
                }}
              >
                <div className="rg-amw__track">
                  {rowTiles.map((tile, tIdx) => {
                    const isSel = selectedId === tile.id
                    const accentStyle = tile.accent
                      ? { ["--amw-tile-accent" as string]: tile.accent }
                      : undefined
                    return (
                      <button
                        key={`${tile.id}-${tIdx}`}
                        type="button"
                        className="rg-amw__tile"
                        data-selected={isSel ? "on" : undefined}
                        style={accentStyle}
                        onClick={() => {
                          setSelectedId((cur) => (cur === tile.id ? null : tile.id))
                          onSelectTile?.(tile)
                        }}
                      >
                        {tile.image ? (
                          <img
                            src={tile.image}
                            alt={tile.title}
                            className="rg-amw__img"
                            loading="lazy"
                          />
                        ) : null}
                        <span className="rg-amw__tile-top">
                          <span className="rg-amw__tile-dot" aria-hidden="true" />
                          {tile.tag ? (
                            <span className="rg-amw__tile-tag">{tile.tag}</span>
                          ) : null}
                        </span>
                        <span className="rg-amw__tile-title">{tile.title}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default AngledMediaWall
