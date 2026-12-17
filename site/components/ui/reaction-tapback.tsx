"use client"

import * as React from "react"
import "./reaction-tapback.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface TapbackOption {
  id: string
  glyph: string
  label: string
}

export interface ReactionTapbackProps {
  options?: TapbackOption[]
  className?: string
}

interface FloatingParticle {
  id: number
  glyph: string
  driftX: number
}

const DEFAULT_OPTIONS: TapbackOption[] = [
  { id: "gem", glyph: "◆", label: "Crisp" },
  { id: "heart", glyph: "♥", label: "Love" },
  { id: "bolt", glyph: "⚡", label: "Fast" },
  { id: "star", glyph: "★", label: "Star" },
  { id: "check", glyph: "✓", label: "Approved" },
]

const TRAY_SPRING = { type: "spring", stiffness: 440, damping: 28, mass: 0.65 } as const
const INSTANT = { duration: 0 } as const

/**
 * Buoyant Reaction Tapback — Compact hairline trigger expanding into a glyph
 * tray that launches buoyant fading reaction particles upward along curved arcs.
 */
export function ReactionTapback({
  options = DEFAULT_OPTIONS,
  className = "",
}: ReactionTapbackProps) {
  const reduced = Boolean(useReducedMotion())
  const [counts, setCounts] = React.useState<Record<string, number>>({
    gem: 12,
    heart: 8,
    bolt: 5,
    star: 3,
    check: 2,
  })
  const [open, setOpen] = React.useState(true)
  const [floaters, setFloaters] = React.useState<FloatingParticle[]>([])
  const idRef = React.useRef(1)

  const react = (opt: TapbackOption) => {
    setCounts((prev) => ({ ...prev, [opt.id]: (prev[opt.id] ?? 0) + 1 }))
    if (reduced) return

    const id = idRef.current++
    const driftX = (Math.random() - 0.5) * 34
    setFloaters((prev) => [...prev.slice(-10), { id, glyph: opt.glyph, driftX }])
    window.setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== id))
    }, 950)
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0)

  return (
    <div className={`rg-rtb ${className}`.trim()}>
      <div className="rg-rtb__stage" aria-hidden="true">
        <AnimatePresence>
          {floaters.map((f) => (
            <motion.span
              key={f.id}
              className="rg-rtb__floater"
              initial={{ opacity: 0.95, y: 0, x: 0, scale: 0.7 }}
              animate={{
                opacity: 0,
                y: -64,
                x: [0, f.driftX * 0.6, f.driftX],
                scale: [0.7, 1.25, 0.9],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              {f.glyph}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <div className="rg-rtb__bar">
        <button
          type="button"
          className="rg-rtb__trigger"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="rg-rtb__gem" aria-hidden="true" />
          <span>{total}</span>
        </button>

        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key="tray"
              className="rg-rtb__tray"
              initial={reduced ? undefined : { opacity: 0, width: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, width: "auto", filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, width: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : TRAY_SPRING}
            >
              {options.map((opt) => (
                <motion.button
                  key={opt.id}
                  type="button"
                  className="rg-rtb__opt"
                  title={opt.label}
                  aria-label={`${opt.label} (${counts[opt.id] ?? 0})`}
                  whileTap={reduced ? undefined : { scale: 0.85 }}
                  onClick={() => react(opt)}
                >
                  <span className="rg-rtb__glyph">{opt.glyph}</span>
                  <span className="rg-rtb__num">{counts[opt.id] ?? 0}</span>
                </motion.button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default ReactionTapback
