"use client"

import * as React from "react"
import "./morph-view-drawer.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type MorphViewId = "root" | "security" | "recovery"

export interface MorphViewDrawerProps {
  defaultView?: MorphViewId
  onViewChange?: (view: MorphViewId) => void
  className?: string
}

const HEIGHT_SPRING = { type: "spring", stiffness: 380, damping: 32, mass: 0.72 } as const
const SLIDE_SPRING = { type: "spring", stiffness: 420, damping: 34, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Multi-View Morph Drawer — Zero-primitive nested stack drawer with spring
 * ResizeObserver height morphing and optical blur-to-focus view navigation.
 */
export function MorphViewDrawer({
  defaultView = "root",
  onViewChange,
  className = "",
}: MorphViewDrawerProps) {
  const reduced = Boolean(useReducedMotion())
  const [view, setView] = React.useState<MorphViewId>(defaultView)
  const [dir, setDir] = React.useState<1 | -1>(1)
  const innerRef = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number | "auto">("auto")

  React.useLayoutEffect(() => {
    const el = innerRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect.height
      if (h) setHeight(Math.round(h))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [view])

  const go = (next: MorphViewId, direction: 1 | -1) => {
    setDir(direction)
    setView(next)
    onViewChange?.(next)
  }

  return (
    <div className={`rg-mvd ${className}`.trim()}>
      <motion.div
        className="rg-mvd__shell"
        animate={height === "auto" || reduced ? undefined : { height }}
        transition={reduced ? INSTANT : HEIGHT_SPRING}
      >
        <div ref={innerRef} className="rg-mvd__measure">
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={view}
              custom={dir}
              className="rg-mvd__view"
              initial={
                reduced
                  ? undefined
                  : { opacity: 0, x: dir * 18, filter: "blur(4px)" }
              }
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={
                reduced
                  ? undefined
                  : { opacity: 0, x: -dir * 18, filter: "blur(4px)" }
              }
              transition={reduced ? INSTANT : SLIDE_SPRING}
            >
              {view === "root" ? (
                <>
                  <div className="rg-mvd__head">
                    <span className="rg-mvd__gem" aria-hidden="true" />
                    <span className="rg-mvd__title">Workspace Controls</span>
                  </div>
                  <div className="rg-mvd__rows">
                    <button
                      type="button"
                      className="rg-mvd__row"
                      onClick={() => go("security", 1)}
                    >
                      <span>Signing & Policy Keys</span>
                      <span className="rg-mvd__chev">→</span>
                    </button>
                    <button
                      type="button"
                      className="rg-mvd__row"
                      onClick={() => go("recovery", 1)}
                    >
                      <span>Recovery & Backup Seed</span>
                      <span className="rg-mvd__chev">→</span>
                    </button>
                  </div>
                </>
              ) : null}

              {view === "security" ? (
                <>
                  <div className="rg-mvd__head">
                    <button
                      type="button"
                      className="rg-mvd__back"
                      onClick={() => go("root", -1)}
                    >
                      ← Back
                    </button>
                    <span className="rg-mvd__title">Signing Keys</span>
                  </div>
                  <p className="rg-mvd__copy">
                    Ed25519 manifest signatures verify each registry file prior to write.
                  </p>
                  <div className="rg-mvd__kv">
                    <span>Key Fingerprint</span>
                    <code>SHA256:9f4a…c12e</code>
                  </div>
                  <button
                    type="button"
                    className="rg-mvd__cta"
                    onClick={() => go("recovery", 1)}
                  >
                    Inspect Backup Seed
                  </button>
                </>
              ) : null}

              {view === "recovery" ? (
                <>
                  <div className="rg-mvd__head">
                    <button
                      type="button"
                      className="rg-mvd__back"
                      onClick={() => go("security", -1)}
                    >
                      ← Back
                    </button>
                    <span className="rg-mvd__title">Recovery Seed</span>
                  </div>
                  <p className="rg-mvd__copy">
                    Keep this phrase offline. Rotating invalidates older CLI tokens immediately.
                  </p>
                  <div className="rg-mvd__seed">
                    <span>garnet</span>
                    <span>spring</span>
                    <span>hairline</span>
                    <span>orbit</span>
                  </div>
                  <button
                    type="button"
                    className="rg-mvd__cta rg-mvd__cta--muted"
                    onClick={() => go("root", -1)}
                  >
                    Done
                  </button>
                </>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

export default MorphViewDrawer
