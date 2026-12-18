"use client"

import * as React from "react"
import "./semantic-cache-hit.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SemanticCacheHitProps {
  /** Cosine similarity of the incoming prompt against the cached one, 0 to 1. */
  similarity: number
  /** At or above this, the lookup counts as a hit. Default 0.85. */
  threshold?: number
  /** Milliseconds saved by skipping inference. */
  savedMs?: number
  /** Tokens that never had to be generated. */
  savedTokens?: number
  /** The prompt the hit matched against, shown on expand. */
  cachedPrompt?: string
  /** Cache layer name, shown in the expanded panel. */
  store?: string
  className?: string
}

const R = 7
const C = 2 * Math.PI * R

function fmtMs(ms: number) {
  if (ms >= 1000) return `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 1)}s`
  return `${Math.round(ms)}ms`
}

function fmtTokens(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`
  return String(n)
}

export function SemanticCacheHit({
  similarity,
  threshold = 0.85,
  savedMs,
  savedTokens,
  cachedPrompt,
  store = "semantic cache",
  className = "",
}: SemanticCacheHitProps) {
  const reduce = Boolean(useReducedMotion())
  const [open, setOpen] = React.useState(false)
  const score = Math.max(0, Math.min(1, similarity))
  const hit = score >= threshold
  const state = hit ? "hit" : "miss"
  const hasPanel = Boolean(cachedPrompt || savedMs != null || savedTokens != null)

  return (
    <div
      className={`rg-sch rg-sch--${state} ${className}`.trim()}
      data-state={state}
      onMouseEnter={() => hasPanel && setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="rg-sch__pill"
        aria-expanded={hasPanel ? open : undefined}
        onClick={() => hasPanel && setOpen((v) => !v)}
        onFocus={() => hasPanel && setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        <span className="rg-sch__ring" aria-hidden>
          <svg viewBox="0 0 18 18" width="18" height="18">
            <circle className="rg-sch__ring-bg" cx="9" cy="9" r={R} />
            <motion.circle
              className="rg-sch__ring-fg"
              cx="9"
              cy="9"
              r={R}
              strokeDasharray={C}
              initial={{ strokeDashoffset: C }}
              animate={{ strokeDashoffset: C * (1 - score) }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 20, mass: 0.7 }}
            />
          </svg>
        </span>
        <span className="rg-sch__text">{hit ? "Cache hit" : "Cache miss"}</span>
        <span className="rg-sch__score">{score.toFixed(2)}</span>
      </button>

      <AnimatePresence initial={false}>
        {open && hasPanel && (
          <motion.div
            className="rg-sch__panel"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 380, damping: 30, mass: 0.6 }}
          >
            {cachedPrompt && (
              <div className="rg-sch__row">
                <span className="rg-sch__key">matched</span>
                <span className="rg-sch__prompt">{cachedPrompt}</span>
              </div>
            )}
            <div className="rg-sch__stats">
              {savedMs != null && (
                <span className="rg-sch__stat">
                  <span className="rg-sch__stat-v">{fmtMs(savedMs)}</span>
                  <span className="rg-sch__stat-k">latency saved</span>
                </span>
              )}
              {savedTokens != null && (
                <span className="rg-sch__stat">
                  <span className="rg-sch__stat-v">{fmtTokens(savedTokens)}</span>
                  <span className="rg-sch__stat-k">tokens skipped</span>
                </span>
              )}
              <span className="rg-sch__stat rg-sch__stat--dim">
                <span className="rg-sch__stat-v">{(threshold).toFixed(2)}</span>
                <span className="rg-sch__stat-k">threshold</span>
              </span>
            </div>
            <div className="rg-sch__store">{store}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SemanticCacheHit
