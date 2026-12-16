"use client"

import * as React from "react"
import "./optimistic-update-flash.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface OptimisticItem {
  id: string
  title: string
  detail?: string
  enabled: boolean
}

export type OptimisticRowState = "idle" | "syncing" | "saved" | "error"

export interface OptimisticUpdateFlashProps {
  items: OptimisticItem[]
  /** Async commit handler; reject or throw to trigger automatic rollback. */
  onCommit?: (id: string, nextEnabled: boolean) => Promise<void>
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Optimistic Update Flash — Applies toggle changes immediately with a
 * specular confirmation sweep, then settles or rolls back visibly with a shake.
 */
export function OptimisticUpdateFlash({
  items,
  onCommit,
  className = "",
}: OptimisticUpdateFlashProps) {
  const reduced = Boolean(useReducedMotion())
  const [rows, setRows] = React.useState<OptimisticItem[]>(items)
  const [statuses, setStatuses] = React.useState<Record<string, OptimisticRowState>>({})
  const timers = React.useRef<Record<string, number>>({})

  React.useEffect(() => {
    setRows(items)
  }, [items])

  React.useEffect(() => {
    const activeTimers = timers.current
    return () => {
      Object.values(activeTimers).forEach((t) => window.clearTimeout(t))
    }
  }, [])

  const setStatusTimed = (id: string, state: OptimisticRowState, clearAfterMs?: number) => {
    window.clearTimeout(timers.current[id])
    setStatuses((prev) => ({ ...prev, [id]: state }))
    if (clearAfterMs) {
      timers.current[id] = window.setTimeout(() => {
        setStatuses((prev) => ({ ...prev, [id]: "idle" }))
      }, clearAfterMs)
    }
  }

  const toggleRow = async (id: string) => {
    if (statuses[id] === "syncing") return
    const target = rows.find((r) => r.id === id)
    if (!target) return

    const prevEnabled = target.enabled
    const nextEnabled = !prevEnabled

    // Apply optimistic state immediately
    setRows((cur) => cur.map((r) => (r.id === id ? { ...r, enabled: nextEnabled } : r)))
    setStatusTimed(id, "syncing")

    try {
      if (onCommit) {
        await onCommit(id, nextEnabled)
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 420))
      }
      setStatusTimed(id, "saved", 1200)
    } catch {
      // Roll back to authoritative value on write failure
      setRows((cur) => cur.map((r) => (r.id === id ? { ...r, enabled: prevEnabled } : r)))
      setStatusTimed(id, "error", 1800)
    }
  }

  return (
    <div className={`rg-ouf ${className}`}>
      {rows.map((row) => {
        const state = statuses[row.id] ?? "idle"
        const statusLabel =
          state === "syncing"
            ? "Syncing"
            : state === "saved"
              ? "Saved"
              : state === "error"
                ? "Rolled back"
                : row.enabled
                  ? "Enabled"
                  : "Off"

        return (
          <motion.div
            key={row.id}
            className="rg-ouf__row"
            data-state={state}
            animate={
              state === "error" && !reduced
                ? { x: [0, -5, 4, -2, 0] }
                : { x: 0 }
            }
            transition={
              state === "error" && !reduced
                ? { duration: 0.32, ease: "easeOut" }
                : INSTANT
            }
          >
            {state === "saved" && !reduced ? (
              <motion.span
                key={`${row.id}-sweep`}
                className="rg-ouf__flash"
                initial={{ x: "-100%", opacity: 0.9 }}
                animate={{ x: "115%", opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden="true"
              />
            ) : null}

            <div className="rg-ouf__info">
              <div className="rg-ouf__title-line">
                <span className="rg-ouf__title">{row.title}</span>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={statusLabel}
                    className="rg-ouf__badge"
                    data-state={state}
                    initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(4px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(4px)" }}
                    transition={reduced ? INSTANT : SWAP_SPRING}
                    aria-live="polite"
                  >
                    {statusLabel}
                  </motion.span>
                </AnimatePresence>
              </div>
              {row.detail ? <span className="rg-ouf__detail">{row.detail}</span> : null}
            </div>

            <motion.button
              type="button"
              role="switch"
              aria-checked={row.enabled}
              aria-label={`Toggle ${row.title}`}
              className="rg-ouf__switch"
              data-on={row.enabled ? "on" : undefined}
              disabled={state === "syncing"}
              whileTap={reduced ? undefined : { scale: 0.94 }}
              transition={PRESS_SPRING}
              onClick={() => void toggleRow(row.id)}
            >
              <motion.span
                className="rg-ouf__thumb"
                layout={!reduced}
                transition={reduced ? INSTANT : PRESS_SPRING}
              />
            </motion.button>
          </motion.div>
        )
      })}
    </div>
  )
}

export default OptimisticUpdateFlash
