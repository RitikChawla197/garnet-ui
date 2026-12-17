"use client"

import * as React from "react"
import "./orbit-cards.css"
import { motion, useReducedMotion } from "motion/react"

export interface OrbitCardItem {
  id: string
  tag: string
  title: string
  metric: string
}

export interface OrbitCardsProps {
  cards?: OrbitCardItem[]
  className?: string
}

const DEFAULT_CARDS: OrbitCardItem[] = [
  { id: "c1", tag: "Core", title: "Edge Router", metric: "1.2ms" },
  { id: "c2", tag: "Guard", title: "Schema Lock", metric: "100%" },
  { id: "c3", tag: "Sync", title: "State Cache", metric: "60fps" },
  { id: "c4", tag: "Flow", title: "Batch Queue", metric: "4.8k/s" },
  { id: "c5", tag: "Trace", title: "Span Replay", metric: "0 drops" },
]

/**
 * Orbit Cards — Spatial card orbit revolving around a central hub with drag
 * rotation, keyboard arrow stepping, depth scaling, and active card zoom.
 */
export function OrbitCards({
  cards = DEFAULT_CARDS,
  className = "",
}: OrbitCardsProps) {
  const reduced = Boolean(useReducedMotion())
  const [activeIdx, setActiveIdx] = React.useState(0)
  const [zoomed, setZoomed] = React.useState(false)
  const dragStartRef = React.useRef<number | null>(null)

  const total = Math.max(1, cards.length)
  const step = (delta: number) => {
    setActiveIdx((prev) => (prev + delta + total) % total)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault()
      step(1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      step(-1)
    }
  }

  const active = cards[activeIdx]

  return (
    <div
      className={`rg-obc ${className}`.trim()}
      tabIndex={0}
      role="region"
      aria-label="Orbiting showcase cards"
      onKeyDown={handleKeyDown}
    >
      <div
        className="rg-obc__stage"
        onPointerDown={(e) => {
          dragStartRef.current = e.clientX
        }}
        onPointerUp={(e) => {
          if (dragStartRef.current === null) return
          const dx = e.clientX - dragStartRef.current
          dragStartRef.current = null
          if (Math.abs(dx) > 22) {
            step(dx < 0 ? 1 : -1)
          }
        }}
      >
        <div className="rg-obc__orbit-ring" aria-hidden="true" />
        <div className="rg-obc__hub" aria-hidden="true" />

        {cards.map((card, i) => {
          let offset = i - activeIdx
          if (offset > total / 2) offset -= total
          if (offset < -total / 2) offset += total

          const angle = (offset / total) * Math.PI * 2
          const x = Math.sin(angle) * 102
          const y = (1 - Math.cos(angle)) * 14 - 8
          const depth = (Math.cos(angle) + 1) / 2 // 0 (back) .. 1 (front)
          const isFront = offset === 0
          const scale = isFront && zoomed ? 1.08 : 0.72 + depth * 0.28

          return (
            <motion.button
              key={card.id}
              type="button"
              className="rg-obc__card"
              data-active={isFront ? "on" : undefined}
              onClick={() => {
                if (isFront) setZoomed((z) => !z)
                else {
                  setActiveIdx(i)
                  setZoomed(false)
                }
              }}
              animate={
                reduced
                  ? { x, y, scale }
                  : { x, y, scale, opacity: 0.35 + depth * 0.65 }
              }
              transition={{ type: "spring", duration: 0.42, bounce: 0.16 }}
              style={{ zIndex: Math.round(depth * 20) }}
            >
              <span className="rg-obc__tag">{card.tag}</span>
              <span className="rg-obc__title">{card.title}</span>
              <span className="rg-obc__metric">{card.metric}</span>
            </motion.button>
          )
        })}
      </div>

      <div className="rg-obc__controls">
        <button type="button" onClick={() => step(-1)} aria-label="Previous card">
          Prev
        </button>
        <span className="rg-obc__focus">
          {active ? `${active.tag} · ${active.title}` : ""}
        </span>
        <button type="button" onClick={() => step(1)} aria-label="Next card">
          Next
        </button>
      </div>
    </div>
  )
}

export default OrbitCards
