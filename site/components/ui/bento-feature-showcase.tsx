"use client"

import * as React from "react"
import "./bento-feature-showcase.css"
import { motion, useReducedMotion } from "motion/react"

export type ShowcaseWidgetKind = "terminal" | "radar" | "nodes"

export interface BentoShowcaseCard {
  id: string
  title: string
  description: string
  kind: ShowcaseWidgetKind
  badge?: string
  colSpan?: 1 | 2
}

export interface BentoFeatureShowcaseProps {
  cards: BentoShowcaseCard[]
  className?: string
}

function TerminalMini({ active, reduced }: { active: boolean; reduced: boolean }) {
  const lines = [
    "$ garnet add morphing-action-bar",
    "✓ verified motion + reduced-motion",
  ]
  return (
    <div className="rg-bfs__term" aria-hidden="true">
      {lines.map((line, i) => (
        <motion.div
          key={line}
          className="rg-bfs__term-line"
          animate={
            reduced
              ? undefined
              : { opacity: active ? 1 : 0.72, x: active ? 2 * (i + 1) : 0 }
          }
          transition={{ duration: 0.22, delay: i * 0.06 }}
        >
          {line}
        </motion.div>
      ))}
    </div>
  )
}

function RadarMini({ active, reduced }: { active: boolean; reduced: boolean }) {
  return (
    <div className="rg-bfs__radar" aria-hidden="true">
      <svg viewBox="0 0 120 56" className="rg-bfs__svg">
        <circle cx="60" cy="28" r="10" className="rg-bfs__ring" />
        <motion.circle
          cx="60"
          cy="28"
          r="20"
          className="rg-bfs__ring"
          animate={reduced ? undefined : { scale: active ? 1.08 : 1, opacity: active ? 0.9 : 0.45 }}
          transition={{ duration: 0.35 }}
        />
        <circle cx="60" cy="28" r="3" fill="var(--bfs-accent)" />
        <circle cx="42" cy="21" r="2.2" fill="var(--bfs-ok)" />
        <circle cx="79" cy="34" r="2.2" fill="var(--bfs-accent)" />
      </svg>
    </div>
  )
}

function NodesMini({ active, reduced }: { active: boolean; reduced: boolean }) {
  return (
    <div className="rg-bfs__nodes" aria-hidden="true">
      <svg viewBox="0 0 160 56" className="rg-bfs__svg">
        <path
          d="M 24 28 C 60 8, 100 48, 136 28"
          fill="none"
          stroke="var(--bfs-line)"
          strokeWidth="1.5"
        />
        <motion.path
          d="M 24 28 C 60 8, 100 48, 136 28"
          fill="none"
          stroke="var(--bfs-accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={false}
          animate={reduced ? undefined : { pathLength: active ? 1 : 0.42 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
        <circle cx="24" cy="28" r="4" fill="var(--bfs-raise)" stroke="var(--bfs-fg)" strokeWidth="1.2" />
        <circle cx="80" cy="28" r="4" fill="var(--bfs-raise)" stroke="var(--bfs-accent)" strokeWidth="1.4" />
        <circle cx="136" cy="28" r="4" fill="var(--bfs-raise)" stroke="var(--bfs-ok)" strokeWidth="1.4" />
      </svg>
    </div>
  )
}

/**
 * Bento Feature Showcase — Interactive marketing bento grid where each tile
 * embeds a live pure-SVG/Motion mini-preview triggered on hover or focus.
 */
export function BentoFeatureShowcase({
  cards,
  className = "",
}: BentoFeatureShowcaseProps) {
  const reduced = Boolean(useReducedMotion())
  const [hoveredId, setHoveredId] = React.useState<string | null>(cards[0]?.id ?? null)

  return (
    <div className={`rg-bfs ${className}`.trim()}>
      {cards.map((card) => {
        const isActive = hoveredId === card.id
        return (
          <motion.article
            key={card.id}
            tabIndex={0}
            className="rg-bfs__card"
            data-span={card.colSpan === 2 ? "2" : "1"}
            data-active={isActive ? "on" : undefined}
            onMouseEnter={() => setHoveredId(card.id)}
            onFocus={() => setHoveredId(card.id)}
          >
            <div className="rg-bfs__head">
              <h3 className="rg-bfs__title">{card.title}</h3>
              {card.badge ? <span className="rg-bfs__badge">{card.badge}</span> : null}
            </div>
            <p className="rg-bfs__desc">{card.description}</p>

            <div className="rg-bfs__viz">
              {card.kind === "terminal" ? (
                <TerminalMini active={isActive} reduced={reduced} />
              ) : card.kind === "radar" ? (
                <RadarMini active={isActive} reduced={reduced} />
              ) : (
                <NodesMini active={isActive} reduced={reduced} />
              )}
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}

export default BentoFeatureShowcase
