"use client"

import * as React from "react"
import "./presence-cursors.css"
import { motion, useReducedMotion } from "motion/react"

export interface PresenceUser {
  id: string
  name: string
  color: string
  status?: string
}

export interface PresenceCursorsProps {
  users?: PresenceUser[]
  className?: string
}

interface Coord {
  x: number
  y: number
  idle: boolean
}

const DEFAULT_USERS: PresenceUser[] = [
  { id: "u1", name: "Saurabh", color: "#38bdf8", status: "Inspecting" },
  { id: "u2", name: "Maya", color: "#3fb98a", status: "Editing" },
  { id: "u3", name: "Ritik", color: "#c01c3c", status: "Reviewing" },
]

const CURSOR_SPRING = { type: "spring", stiffness: 145, damping: 24, mass: 0.65 } as const
const INSTANT = { duration: 0 } as const

/**
 * Multiplayer Presence Cursors — Smoothly interpolates sparse collaborative
 * pointer updates at 60fps with user name tags and automatic idle fade.
 */
export function PresenceCursors({
  users = DEFAULT_USERS,
  className = "",
}: PresenceCursorsProps) {
  const reduced = Boolean(useReducedMotion())

  // Positions are authored as percentages but animated as transforms, so the
  // surface has to be measured. Animating left/top instead would relayout on
  // every frame and register as cumulative layout shift — negligible in a
  // small card, 0.09 when this fills a hero.
  const surfaceRef = React.useRef<HTMLDivElement>(null)
  const [box, setBox] = React.useState({ w: 0, h: 0 })

  React.useEffect(() => {
    const el = surfaceRef.current
    if (!el) return
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    read()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const [coords, setCoords] = React.useState<Record<string, Coord>>({
    u1: { x: 24, y: 34, idle: false },
    u2: { x: 64, y: 62, idle: false },
    u3: { x: 48, y: 26, idle: true },
  })

  React.useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => {
      setCoords((prev) => {
        const next: Record<string, Coord> = { ...prev }
        users.forEach((u, idx) => {
          if (Math.random() < 0.35 && idx === 2) {
            next[u.id] = { ...(prev[u.id] ?? { x: 50, y: 50 }), idle: true }
            return
          }
          const cur = prev[u.id] ?? { x: 40, y: 40, idle: false }
          const nx = Math.max(14, Math.min(82, cur.x + (Math.random() - 0.5) * 34))
          const ny = Math.max(18, Math.min(78, cur.y + (Math.random() - 0.5) * 28))
          next[u.id] = { x: nx, y: ny, idle: false }
        })
        return next
      })
    }, 1150)

    return () => window.clearInterval(timer)
  }, [reduced, users])

  return (
    <div className={`rg-pcs ${className}`.trim()}>
      <div className="rg-pcs__surface" ref={surfaceRef}>
        <div className="rg-pcs__doc">
          <span className="rg-pcs__doc-label">registry-schema.ts</span>
          <span className="rg-pcs__doc-line rg-pcs__doc-line--long" />
          <span className="rg-pcs__doc-line" />
        </div>

        {users.map((u) => {
          const pos = coords[u.id] ?? { x: 40, y: 40, idle: false }
          return (
            <motion.div
              key={u.id}
              className="rg-pcs__cursor"
              animate={{
                x: (pos.x / 100) * box.w,
                y: (pos.y / 100) * box.h,
                opacity: pos.idle ? (reduced ? 0.45 : 0.38) : 1,
              }}
              transition={reduced ? INSTANT : CURSOR_SPRING}
            >
              <svg viewBox="0 0 18 18" className="rg-pcs__arrow" aria-hidden="true">
                <path
                  d="M2.5 2 L14.5 7.5 L8.8 9.2 L7 15 Z"
                  fill={u.color}
                  stroke="#0d0d10"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="rg-pcs__tag" style={{ backgroundColor: u.color }}>
                <span>{u.name}</span>
                {!pos.idle && u.status ? <span className="rg-pcs__status">· {u.status}</span> : null}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default PresenceCursors
