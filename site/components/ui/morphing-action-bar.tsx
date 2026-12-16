"use client"

import * as React from "react"
import "./morphing-action-bar.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type ActionBarMode = "idle" | "progress" | "input" | "done"

export interface MorphingActionBarProps {
  mode?: ActionBarMode
  defaultMode?: ActionBarMode
  onModeChange?: (mode: ActionBarMode) => void
  onSubmitNote?: (note: string) => void
  statusText?: string
  /** Progress percentage (0-100) shown in progress mode. Defaults to 64. */
  progress?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 380, damping: 30, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Morphing Action Bar — Dynamic Island-inspired floating pill that smoothly
 * adapts its measured width and inner controls across idle, progress, input, and done states.
 */
export function MorphingActionBar({
  mode: controlledMode,
  defaultMode = "idle",
  onModeChange,
  onSubmitNote,
  statusText = "Ready · 3 checks",
  progress = 64,
  className = "",
}: MorphingActionBarProps) {
  const reduced = Boolean(useReducedMotion())
  const [uncontrolledMode, setUncontrolledMode] = React.useState<ActionBarMode>(defaultMode)
  const mode = controlledMode ?? uncontrolledMode
  const [note, setNote] = React.useState("")
  const [submittedNote, setSubmittedNote] = React.useState("")
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const [width, setWidth] = React.useState<number | "auto">("auto")

  const setMode = React.useCallback(
    (next: ActionBarMode) => {
      if (controlledMode === undefined) setUncontrolledMode(next)
      onModeChange?.(next)
    },
    [controlledMode, onModeChange],
  )

  React.useLayoutEffect(() => {
    const el = innerRef.current
    if (!el) return
    const measure = () => setWidth(Math.ceil(el.scrollWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [mode, note, statusText, progress])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = note.trim() || "Deploy verified"
    setSubmittedNote(trimmed)
    onSubmitNote?.(trimmed)
    setNote("")
    setMode("done")
  }

  const swapTransition = reduced ? INSTANT : SWAP_SPRING

  return (
    <motion.div
      className={`rg-mab ${className}`.trim()}
      data-mode={mode}
      animate={reduced || width === "auto" ? undefined : { width }}
      transition={swapTransition}
    >
      <div ref={innerRef} className="rg-mab__measure">
        <AnimatePresence mode="popLayout" initial={false}>
          {mode === "idle" ? (
            <motion.div
              key="idle"
              className="rg-mab__row"
              initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={swapTransition}
            >
              <span className="rg-mab__dot" aria-hidden="true" />
              <span className="rg-mab__label">{statusText}</span>
              <motion.button
                type="button"
                className="rg-mab__btn rg-mab__btn--ghost"
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={PRESS_SPRING}
                onClick={() => setMode("input")}
              >
                Note
              </motion.button>
              <motion.button
                type="button"
                className="rg-mab__btn rg-mab__btn--primary"
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={PRESS_SPRING}
                onClick={() => setMode("progress")}
              >
                Deploy
              </motion.button>
            </motion.div>
          ) : mode === "progress" ? (
            <motion.div
              key="progress"
              className="rg-mab__row"
              initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={swapTransition}
            >
              <span className="rg-mab__spin" aria-hidden="true" />
              <span className="rg-mab__label">Syncing edge</span>
              <span className="rg-mab__track" aria-hidden="true">
                <motion.span
                  className="rg-mab__fill"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.max(0.05, Math.min(1, progress / 100)) }}
                  transition={swapTransition}
                />
              </span>
              <span className="rg-mab__pct">{progress}%</span>
              <motion.button
                type="button"
                className="rg-mab__icon"
                aria-label="Complete deployment"
                whileTap={reduced ? undefined : { scale: 0.92 }}
                transition={PRESS_SPRING}
                onClick={() => setMode("done")}
              >
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.8 7.5 5.6 10.2 11.2 4" />
                </svg>
              </motion.button>
            </motion.div>
          ) : mode === "input" ? (
            <motion.form
              key="input"
              className="rg-mab__row"
              onSubmit={submit}
              initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={swapTransition}
            >
              <input
                type="text"
                className="rg-mab__input"
                placeholder="Add release note..."
                aria-label="Release note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault()
                    setMode("idle")
                  }
                }}
                autoFocus
              />
              <motion.button
                type="button"
                className="rg-mab__btn rg-mab__btn--ghost"
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={PRESS_SPRING}
                onClick={() => setMode("idle")}
              >
                Esc
              </motion.button>
              <motion.button
                type="submit"
                className="rg-mab__btn rg-mab__btn--primary"
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={PRESS_SPRING}
              >
                Save
              </motion.button>
            </motion.form>
          ) : (
            <motion.div
              key="done"
              className="rg-mab__row"
              initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={swapTransition}
            >
              <span className="rg-mab__ok" aria-hidden="true">
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.8 7.5 5.6 10.2 11.2 4" />
                </svg>
              </span>
              <span className="rg-mab__label">{submittedNote || "Live on edge"}</span>
              <motion.button
                type="button"
                className="rg-mab__btn rg-mab__btn--ghost"
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={PRESS_SPRING}
                onClick={() => setMode("idle")}
              >
                Reset
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

export default MorphingActionBar
