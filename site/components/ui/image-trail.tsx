"use client"

import * as React from "react"
import "./image-trail.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface TrailMediaItem {
  id: string
  label: string
  accent?: string
  src?: string
}

export interface ImageTrailProps {
  items?: TrailMediaItem[]
  /** Minimum pointer distance in pixels before spawning the next trail frame. Defaults to 36. */
  spawnDistance?: number
  /** Maximum simultaneous trail frames visible. Defaults to 6. */
  maxVisible?: number
  /** Frame lifetime in milliseconds before fading out. Defaults to 850. */
  fadeAfterMs?: number
  hint?: string
  className?: string
}

interface TrailStamp {
  uid: number
  item: TrailMediaItem
  x: number
  y: number
  rotate: number
}

const DEFAULT_ITEMS: TrailMediaItem[] = [
  { id: "t1", label: "01 · Glass" },
  { id: "t2", label: "02 · Grid" },
  { id: "t3", label: "03 · Pulse" },
  { id: "t4", label: "04 · Mesh" },
  { id: "t5", label: "05 · Prism" },
]

const INSTANT = { duration: 0 } as const
const TRAIL_EASE = [0.22, 1, 0.36, 1] as const

/**
 * Image Trail — Spawns tactile media cards along pointer movement that
 * scale, rotate subtly, and blur-fade out behind the cursor.
 */
export function ImageTrail({
  items = DEFAULT_ITEMS,
  spawnDistance = 36,
  maxVisible = 6,
  fadeAfterMs = 850,
  hint = "Move cursor across stage to spawn trail",
  className = "",
}: ImageTrailProps) {
  const reduced = Boolean(useReducedMotion())
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const lastPosRef = React.useRef<{ x: number; y: number } | null>(null)
  const indexRef = React.useRef(0)
  const uidRef = React.useRef(0)
  const timersRef = React.useRef<number[]>([])

  const [stamps, setStamps] = React.useState<TrailStamp[]>([])
  const [staticIdx, setStaticIdx] = React.useState(0)

  React.useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  const spawnAt = React.useCallback(
    (x: number, y: number) => {
      if (reduced || !items.length) return
      const item = items[indexRef.current % items.length]
      indexRef.current += 1
      uidRef.current += 1
      const uid = uidRef.current
      const rotate = ((uid % 5) - 2) * 3.5

      setStamps((prev) => [...prev.slice(-(maxVisible - 1)), { uid, item, x, y, rotate }])

      const t = window.setTimeout(() => {
        setStamps((prev) => prev.filter((s) => s.uid !== uid))
      }, fadeAfterMs)
      timersRef.current.push(t)
    },
    [items, maxVisible, fadeAfterMs, reduced],
  )

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const last = lastPosRef.current
    if (!last || Math.hypot(x - last.x, y - last.y) >= spawnDistance) {
      lastPosRef.current = { x, y }
      spawnAt(x, y)
    }
  }

  const handleTriggerClick = () => {
    if (reduced) {
      setStaticIdx((i) => (i + 1) % items.length)
      return
    }
    const stage = stageRef.current
    const w = stage?.clientWidth ?? 320
    const h = stage?.clientHeight ?? 170
    const jitterX = w * 0.28 + ((uidRef.current * 47) % Math.max(40, Math.round(w * 0.44)))
    const jitterY = h * 0.34 + ((uidRef.current * 31) % Math.max(30, Math.round(h * 0.32)))
    spawnAt(jitterX, jitterY)
  }

  return (
    <div
      ref={stageRef}
      className={`rg-itr ${className}`.trim()}
      onMouseMove={handlePointerMove}
      onMouseLeave={() => {
        lastPosRef.current = null
      }}
    >
      <div className="rg-itr__chrome">
        <span className="rg-itr__hint">{hint}</span>
        <button
          type="button"
          className="rg-itr__btn"
          onClick={handleTriggerClick}
        >
          {reduced ? `Card ${staticIdx + 1}/${items.length}` : "Spawn card"}
        </button>
      </div>

      {reduced ? (
        <div className="rg-itr__static">
          {items[staticIdx] ? (
            <div className="rg-itr__card rg-itr__card--static">
              {items[staticIdx].src ? (
                <img src={items[staticIdx].src} alt={items[staticIdx].label} className="rg-itr__img" />
              ) : (
                <span className="rg-itr__art" aria-hidden="true" />
              )}
              <span className="rg-itr__label">{items[staticIdx].label}</span>
            </div>
          ) : null}
        </div>
      ) : (
        <AnimatePresence>
          {stamps.map((stamp) => (
            <motion.div
              key={stamp.uid}
              className="rg-itr__card"
              style={{
                left: stamp.x,
                top: stamp.y,
                rotate: stamp.rotate,
              }}
              initial={{ opacity: 0, scale: 0.72, x: "-50%", y: "-50%", filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%", filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.84, x: "-50%", y: "-42%", filter: "blur(6px)" }}
              transition={reduced ? INSTANT : { duration: 0.28, ease: TRAIL_EASE }}
              aria-hidden="true"
            >
              {stamp.item.src ? (
                <img src={stamp.item.src} alt="" className="rg-itr__img" />
              ) : (
                <span className="rg-itr__art" />
              )}
              <span className="rg-itr__label">{stamp.item.label}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      )}
    </div>
  )
}

export default ImageTrail
