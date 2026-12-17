"use client"

import * as React from "react"
import "./bento-feature-showcase.css"
import { motion, useReducedMotion } from "motion/react"

export type ShowcaseWidgetKind = "terminal" | "radar" | "nodes" | "checks" | "metrics"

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

function CommandWidget({ active }: { active: boolean }) {
  const [copied, setCopied] = React.useState(false)
  const cmd = "npx shadcn@latest add @garnet/tool-call"

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard?.writeText(cmd).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="rg-bfs__cli" data-active={active ? "on" : undefined}>
      <div className="rg-bfs__cli-bar">
        <code className="rg-bfs__cli-cmd">
          <span className="rg-bfs__prompt">$</span> {cmd}
        </code>
        <button
          type="button"
          className="rg-bfs__copy"
          onClick={handleCopy}
          aria-label={copied ? "Copied install command" : "Copy install command"}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="rg-bfs__cli-out">
        <span className="rg-bfs__ok-dot" aria-hidden="true" />
        <span>Wrote components/ui/tool-call.tsx · zero runtime primitives</span>
      </div>
    </div>
  )
}

function ChecksWidget({ active, reduced }: { active: boolean; reduced: boolean }) {
  const checks = [
    { name: "JSON schema", stat: "0.2ms" },
    { name: "PII scrub", stat: "Clean" },
  ]
  return (
    <div className="rg-bfs__checks">
      {checks.map((item, idx) => (
        <motion.div
          key={item.name}
          className="rg-bfs__check-row"
          animate={reduced ? undefined : { x: active ? 2 : 0 }}
          transition={{ duration: 0.2, delay: idx * 0.04 }}
        >
          <span className="rg-bfs__check-name">
            <span className="rg-bfs__ok-dot" aria-hidden="true" />
            {item.name}
          </span>
          <span className="rg-bfs__check-stat">{item.stat}</span>
        </motion.div>
      ))}
    </div>
  )
}

function LatencyBarsWidget({ active, reduced }: { active: boolean; reduced: boolean }) {
  const regions = [
    { region: "iad1", ms: "11ms", pct: 0.42 },
    { region: "fra1", ms: "18ms", pct: 0.68 },
    { region: "sin1", ms: "24ms", pct: 0.88 },
  ]
  return (
    <div className="rg-bfs__bars">
      {regions.map((r, idx) => (
        <div key={r.region} className="rg-bfs__bar-row">
          <span className="rg-bfs__bar-lbl">{r.region}</span>
          <span className="rg-bfs__bar-track">
            <motion.span
              className="rg-bfs__bar-fill"
              initial={false}
              animate={{
                scaleX: reduced ? r.pct : active ? r.pct : r.pct * 0.72,
              }}
              transition={{ duration: 0.32, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
          <span className="rg-bfs__bar-val">{r.ms}</span>
        </div>
      ))}
    </div>
  )
}

/**
 * Bento Feature Showcase — Clean Radix / Rare UI monochrome feature grid with
 * copyable CLI preview, live policy check rows, and regional latency distribution.
 */
export function BentoFeatureShowcase({
  cards,
  className = "",
}: BentoFeatureShowcaseProps) {
  const reduced = Boolean(useReducedMotion())
  const [activeId, setActiveId] = React.useState<string | null>(cards[0]?.id ?? null)

  return (
    <div className={`rg-bfs ${className}`.trim()}>
      {cards.map((card) => {
        const isActive = activeId === card.id
        return (
          <article
            key={card.id}
            tabIndex={0}
            className="rg-bfs__card"
            data-span={card.colSpan === 2 ? "2" : "1"}
            data-active={isActive ? "on" : undefined}
            onMouseEnter={() => setActiveId(card.id)}
            onFocus={() => setActiveId(card.id)}
          >
            <div className="rg-bfs__head">
              <h3 className="rg-bfs__title">{card.title}</h3>
              {card.badge ? <span className="rg-bfs__badge">{card.badge}</span> : null}
            </div>
            <p className="rg-bfs__desc">{card.description}</p>

            <div className="rg-bfs__viz">
              {card.kind === "terminal" ? (
                <CommandWidget active={isActive} />
              ) : card.kind === "radar" || card.kind === "checks" ? (
                <ChecksWidget active={isActive} reduced={reduced} />
              ) : (
                <LatencyBarsWidget active={isActive} reduced={reduced} />
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}

export default BentoFeatureShowcase
