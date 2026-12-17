"use client"

import * as React from "react"
import "./pull-to-refresh.css"
import { motion, useReducedMotion } from "motion/react"

export interface PullToRefreshProps {
  threshold?: number
  onRefresh?: () => Promise<void> | void
  className?: string
}

const ITEMS_POOL = [
  ["Registry synced", "0ms delta", "3s ago"],
  ["Token checksum ok", "SHA-256", "2m ago"],
  ["Edge route balanced", "SFO-01", "8m ago"],
]

const SETTLE = { type: "spring", stiffness: 380, damping: 28, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Pull to Refresh — Elastic top-pull overscroll threshold indicator with
 * progressive radial ring filling and spring release state.
 */
export function PullToRefresh({
  threshold = 46,
  onRefresh,
  className = "",
}: PullToRefreshProps) {
  const reduced = Boolean(useReducedMotion())
  const [pull, setPull] = React.useState(0)
  const [refreshing, setRefreshing] = React.useState(false)
  const [count, setCount] = React.useState(1)
  const startY = React.useRef<number | null>(null)

  const triggerRefresh = React.useCallback(async () => {
    setRefreshing(true)
    setPull(threshold)
    await onRefresh?.()
    window.setTimeout(() => {
      setRefreshing(false)
      setPull(0)
      setCount((c) => c + 1)
    }, 850)
  }, [onRefresh, threshold])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button") || refreshing) return
    e.currentTarget.setPointerCapture(e.pointerId)
    startY.current = e.clientY
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startY.current === null || refreshing) return
    const dy = Math.max(0, (e.clientY - startY.current) * 0.52)
    setPull(Math.min(threshold * 1.4, dy))
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startY.current === null) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    startY.current = null
    if (pull >= threshold) {
      triggerRefresh()
    } else {
      setPull(0)
    }
  }

  const pct = Math.min(1, pull / threshold)
  const armed = pull >= threshold

  return (
    <div className={`rg-ptr ${className}`.trim()}>
      <div className="rg-ptr__head">
        <span className="rg-ptr__hint">Pull list down ↓</span>
        <button
          type="button"
          className="rg-ptr__sim"
          disabled={refreshing}
          onClick={triggerRefresh}
        >
          {refreshing ? "Refreshing…" : "Simulate pull"}
        </button>
      </div>

      <div
        className="rg-ptr__viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="rg-ptr__indicator"
          style={{ opacity: refreshing || pull > 4 ? Math.max(0.2, pct) : 0 }}
        >
          <svg viewBox="0 0 24 24" className="rg-ptr__ring" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" className="rg-ptr__ring-bg" />
            <circle
              cx="12"
              cy="12"
              r="8.5"
              className="rg-ptr__ring-fill"
              data-armed={armed || refreshing ? "on" : undefined}
              data-spin={refreshing && !reduced ? "on" : undefined}
              strokeDasharray="53.4"
              strokeDashoffset={(53.4 * (1 - pct)).toFixed(1)}
            />
          </svg>
          <span className="rg-ptr__status">
            {refreshing ? "Syncing…" : armed ? "Release" : "Pull"}
          </span>
        </div>

        <motion.ul
          className="rg-ptr__list"
          animate={reduced ? undefined : { y: pull }}
          transition={startY.current !== null ? INSTANT : SETTLE}
        >
          {ITEMS_POOL.map(([title, badge, time], idx) => (
            <li key={idx} className="rg-ptr__row">
              <span>{idx === 0 ? `${title} #${count}` : title}</span>
              <span className="rg-ptr__meta">
                {badge} · {time}
              </span>
            </li>
          ))}
        </motion.ul>
      </div>
    </div>
  )
}

export default PullToRefresh
