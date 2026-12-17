"use client"

import * as React from "react"
import "./route-loading-bar.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type RouteLoadStatus = "idle" | "loading" | "complete"

export interface RouteLoadingBarProps {
  /** Controlled navigation state. Defaults cleanly to interactive auto demo. */
  status?: RouteLoadStatus
  className?: string
}

const SWAP = { type: "spring", duration: 0.34, bounce: 0.12 } as const
const INSTANT = { duration: 0 } as const

/**
 * Route Loading Bar — Minimalist top hairline bar easing asymptotically
 * toward 90% during navigation and snapping out cleanly on finish.
 */
export function RouteLoadingBar({
  status: controlledStatus,
  className = "",
}: RouteLoadingBarProps) {
  const reduced = Boolean(useReducedMotion())
  const [internalStatus, setInternalStatus] = React.useState<RouteLoadStatus>("loading")
  const [pct, setPct] = React.useState(0)

  const status = controlledStatus ?? internalStatus

  React.useEffect(() => {
    if (status === "idle") {
      setPct(0)
      return
    }
    if (status === "complete") {
      setPct(100)
      const hide = window.setTimeout(() => setPct(0), 420)
      return () => window.clearTimeout(hide)
    }

    setPct(18)
    const timer = window.setInterval(() => {
      setPct((cur) => cur + (90 - cur) * 0.22)
    }, 180)
    return () => window.clearInterval(timer)
  }, [status])

  const triggerNav = () => {
    if (controlledStatus !== undefined) return
    setInternalStatus("loading")
    window.setTimeout(() => setInternalStatus("complete"), 1150)
  }

  return (
    <div className={`rg-rlb ${className}`.trim()}>
      <div className="rg-rlb__frame">
        <AnimatePresence>
          {pct > 0 ? (
            <motion.div
              key="bar"
              className="rg-rlb__track"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.22 }}
            >
              <motion.div
                className="rg-rlb__fill"
                animate={{ width: `${pct}%` }}
                transition={
                  reduced
                    ? INSTANT
                    : { duration: pct >= 99 ? 0.16 : 0.22, ease: [0.22, 1, 0.36, 1] }
                }
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="rg-rlb__body">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={status}
              className="rg-rlb__state"
              data-status={status}
              initial={reduced ? undefined : { opacity: 0, y: 3, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, y: -3, filter: "blur(3px)" }}
              transition={reduced ? INSTANT : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {status === "loading" && `Loading route… ${Math.round(pct)}%`}
              {status === "complete" && "Route hydrated"}
              {status === "idle" && "Ready"}
            </motion.span>
          </AnimatePresence>

          {controlledStatus === undefined ? (
            <div className="rg-rlb__actions">
              <button type="button" onClick={triggerNav}>
                Navigate
              </button>
              <button
                type="button"
                onClick={() => setInternalStatus("complete")}
              >
                Finish
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default RouteLoadingBar
