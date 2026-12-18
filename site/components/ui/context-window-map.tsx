"use client"

import * as React from "react"
import "./context-window-map.css"
import { motion, useReducedMotion } from "motion/react"

export interface ContextSegment {
  id: string
  label: string
  tokens: number
  /** Any CSS colour. Falls back to the palette, by position. */
  color?: string
}

export interface ContextWindowMapProps {
  segments: ContextSegment[]
  /** Size of the context window the segments are measured against. */
  maxTokens: number
  label?: string
  /** Show the unused remainder as a dashed region. Default true. */
  showHeadroom?: boolean
  /** Fraction of the window at which the readout turns amber, then red. */
  warnAt?: number
  dangerAt?: number
  className?: string
}

const PALETTE = ["#7c7cf0", "#3dd68c", "#ffc53d", "#f07c9e", "#5cc8e8", "#c08cf0"]
const fmt = new Intl.NumberFormat("en-US")

function compact(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`
  return String(n)
}

export function ContextWindowMap({
  segments,
  maxTokens,
  label = "Context window",
  showHeadroom = true,
  warnAt = 0.75,
  dangerAt = 0.92,
  className = "",
}: ContextWindowMapProps) {
  const reduce = Boolean(useReducedMotion())
  const [active, setActive] = React.useState<string | null>(null)

  const used = segments.reduce((sum, s) => sum + Math.max(0, s.tokens), 0)
  const capacity = Math.max(1, maxTokens)
  const ratio = used / capacity
  const headroom = Math.max(0, capacity - used)
  const level = ratio >= dangerAt ? "danger" : ratio >= warnAt ? "warn" : "ok"

  const rows = segments.map((s, i) => ({
    ...s,
    tokens: Math.max(0, s.tokens),
    color: s.color ?? PALETTE[i % PALETTE.length],
    pct: Math.max(0, s.tokens) / capacity,
  }))

  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 80, damping: 20, mass: 0.8 }

  return (
    <div
      className={`rg-cwm ${className}`.trim()}
      data-level={level}
      onMouseLeave={() => setActive(null)}
    >
      <div className="rg-cwm__head">
        <span className="rg-cwm__label">{label}</span>
        <span className="rg-cwm__readout">
          <span className="rg-cwm__used">{fmt.format(used)}</span>
          <span className="rg-cwm__max"> / {fmt.format(capacity)}</span>
        </span>
      </div>

      <div
        className="rg-cwm__bar"
        role="img"
        aria-label={`${fmt.format(used)} of ${fmt.format(capacity)} tokens allocated`}
        data-dimmed={active ? "true" : "false"}
      >
        {rows.map((r) => (
          <motion.span
            key={r.id}
            className="rg-cwm__seg"
            style={{ background: r.color }}
            data-active={active === r.id ? "true" : "false"}
            initial={{ flexGrow: 0 }}
            animate={{ flexGrow: r.pct }}
            transition={spring}
            onMouseEnter={() => setActive(r.id)}
          />
        ))}
        {showHeadroom && (
          <motion.span
            className="rg-cwm__head-room"
            data-active={active === "__headroom" ? "true" : "false"}
            initial={{ flexGrow: 0 }}
            animate={{ flexGrow: headroom / capacity }}
            transition={spring}
            onMouseEnter={() => setActive("__headroom")}
          />
        )}
      </div>

      <ul className="rg-cwm__legend">
        {rows.map((r) => (
          <li
            key={r.id}
            className="rg-cwm__item"
            data-active={active === r.id ? "true" : "false"}
            data-muted={active && active !== r.id ? "true" : "false"}
            onMouseEnter={() => setActive(r.id)}
          >
            <span className="rg-cwm__swatch" style={{ background: r.color }} aria-hidden />
            <span className="rg-cwm__name">{r.label}</span>
            <span className="rg-cwm__tokens">{compact(r.tokens)}</span>
            <span className="rg-cwm__pct">{(r.pct * 100).toFixed(r.pct < 0.01 ? 1 : 0)}%</span>
          </li>
        ))}
        {showHeadroom && (
          <li
            className="rg-cwm__item rg-cwm__item--headroom"
            data-active={active === "__headroom" ? "true" : "false"}
            data-muted={active && active !== "__headroom" ? "true" : "false"}
            onMouseEnter={() => setActive("__headroom")}
          >
            <span className="rg-cwm__swatch rg-cwm__swatch--empty" aria-hidden />
            <span className="rg-cwm__name">Headroom</span>
            <span className="rg-cwm__tokens">{compact(headroom)}</span>
            <span className="rg-cwm__pct">{((headroom / capacity) * 100).toFixed(0)}%</span>
          </li>
        )}
      </ul>
    </div>
  )
}

export default ContextWindowMap
