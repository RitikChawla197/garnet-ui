"use client"

import * as React from "react"
import "./reveal-on-enter.css"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"

export type RevealDirection = "up" | "down" | "left" | "right"

export interface RevealItem {
  id: string
  title: string
  meta?: string
}

export interface RevealOnEnterProps {
  items: RevealItem[]
  direction?: RevealDirection
  /** Travel distance in pixels. Defaults to 16. */
  distance?: number
  /** Per-item stagger delay in seconds. Defaults to 0.08. */
  stagger?: number
  /** Trigger only on first viewport intersection. Defaults to true. */
  once?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const HERO_SPRING = { type: "spring", stiffness: 300, damping: 22 } as const

function getOffset(direction: RevealDirection, distance: number) {
  if (direction === "up") return { x: 0, y: distance }
  if (direction === "down") return { x: 0, y: -distance }
  if (direction === "left") return { x: distance, y: 0 }
  return { x: -distance, y: 0 }
}

/**
 * Reveal on Enter — Viewport-triggered blur-to-focus stagger with configurable
 * travel direction, distance, and once-only observation.
 */
export function RevealOnEnter({
  items,
  direction = "up",
  distance = 16,
  stagger = 0.08,
  once = true,
  className = "",
}: RevealOnEnterProps) {
  const reduced = Boolean(useReducedMotion())
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const inView = useInView(rootRef, { once, amount: 0.15 })
  const offset = getOffset(direction, distance)

  return (
    <div ref={rootRef} className={`rg-roe ${className}`.trim()}>
      <AnimatePresence>
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            className="rg-roe__item"
            initial={
              reduced
                ? false
                : { opacity: 0, x: offset.x, y: offset.y, filter: "blur(5px)" }
            }
            animate={
              reduced || inView
                ? { opacity: 1, x: 0, y: 0, filter: "blur(0px)" }
                : { opacity: 0, x: offset.x, y: offset.y, filter: "blur(5px)" }
            }
            transition={
              reduced ? INSTANT : { ...HERO_SPRING, delay: idx * stagger }
            }
          >
            <span className="rg-roe__idx">{String(idx + 1).padStart(2, "0")}</span>
            <span className="rg-roe__title">{item.title}</span>
            {item.meta ? <span className="rg-roe__meta">{item.meta}</span> : null}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default RevealOnEnter
