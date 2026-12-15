"use client"

import * as React from "react"
import "./audit-trail.css"
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from "motion/react"

export type AuditOutcome = "allowed" | "blocked" | "escalated"

export interface AuditEvent {
  id: string
  timestamp: string
  actor: string
  actorType?: "agent" | "human" | "system"
  action: string
  target?: string
  outcome: AuditOutcome
}

export interface AuditTrailProps {
  events: AuditEvent[]
  /** Optional export callback; falls back to copying JSON if omitted. */
  onExport?: (events: AuditEvent[]) => void
  className?: string
}

type FilterKey = "all" | AuditOutcome

const INSTANT: Transition = { duration: 0 }
const SWAP: Transition = { type: "spring", duration: 0.4, bounce: 0.14 }
// fast bounceless spring so the row highlight stays glued under the pointer
const TRACK: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const PRESS: Transition = { type: "spring", stiffness: 520, damping: 18, mass: 0.5 }

const swapVariants: Variants = {
  enter: { y: 5, opacity: 0, filter: "blur(3px)" },
  center: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: { y: -5, opacity: 0, filter: "blur(3px)" },
}

export function AuditTrail({ events, onExport, className = "" }: AuditTrailProps) {
  const [filter, setFilter] = React.useState<FilterKey>("all")
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [exported, setExported] = React.useState(false)
  const [hoverBox, setHoverBox] = React.useState<{ y: number; h: number } | null>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const uid = React.useId()
  const reduce = !!useReducedMotion()

  const visible = React.useMemo(
    () => (filter === "all" ? events : events.filter((e) => e.outcome === filter)),
    [events, filter],
  )

  const handleExport = async () => {
    if (onExport) {
      onExport(visible)
    } else {
      try {
        await navigator.clipboard.writeText(JSON.stringify(visible, null, 2))
      } catch {
        /* clipboard unavailable */
      }
    }
    setExported(true)
    window.setTimeout(() => setExported(false), 1600)
  }

  const trackRow = (el: HTMLButtonElement) => {
    const list = listRef.current
    if (!list) return
    setHoverBox({ y: el.offsetTop, h: el.offsetHeight })
  }

  return (
    <div data-slot="audit-trail" className={`rg-audit ${className}`} role="region" aria-label="Audit trail">
      <div className="rg-audit__bar">
        <div className="rg-audit__filters" role="tablist" aria-label="Filter outcome">
          {(["all", "allowed", "blocked", "escalated"] as const).map((key) => {
            const on = filter === key
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={on}
                className="rg-audit__chip"
                onClick={() => {
                  setFilter(key)
                  setHoverBox(null)
                }}
              >
                {on && (
                  <motion.span
                    layoutId={`audit-pill-${uid}`}
                    className="rg-audit__chip-pill"
                    transition={reduce ? INSTANT : TRACK}
                  />
                )}
                <span className="rg-audit__chip-label">{key}</span>
              </button>
            )
          })}
        </div>

        <motion.button
          type="button"
          className="rg-audit__export"
          data-done={exported}
          whileTap={reduce ? undefined : { scale: 0.94 }}
          transition={PRESS}
          onClick={handleExport}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={exported ? "done" : "idle"}
              variants={swapVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reduce ? INSTANT : SWAP}
            >
              {exported ? "Exported" : "Export"}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>

      <ul
        ref={listRef}
        className="rg-audit__list"
        onMouseLeave={() => setHoverBox(null)}
      >
        {hoverBox && (
          <motion.div
            aria-hidden="true"
            className="rg-audit__hover"
            initial={false}
            animate={{ y: hoverBox.y, height: hoverBox.h, opacity: 1 }}
            transition={reduce ? INSTANT : TRACK}
          />
        )}

        <AnimatePresence initial={false}>
          {visible.map((ev) => {
            const open = selectedId === ev.id
            return (
              <motion.li
                key={ev.id}
                layout={reduce ? false : "position"}
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={reduce ? INSTANT : SWAP}
                className="rg-audit__row"
              >
                <button
                  type="button"
                  className="rg-audit__btn"
                  aria-expanded={ev.target ? open : undefined}
                  onMouseEnter={(e) => trackRow(e.currentTarget)}
                  onFocus={(e) => trackRow(e.currentTarget)}
                  onClick={() => ev.target && setSelectedId(open ? null : ev.id)}
                >
                  <span className={`rg-audit__dot rg-audit__dot--${ev.outcome}`} aria-hidden="true" />
                  <span className="rg-audit__action">{ev.action}</span>
                  <span className="rg-audit__actor">{ev.actor}</span>
                  <span className="rg-audit__time">{ev.timestamp}</span>
                </button>

                <AnimatePresence initial={false}>
                  {open && ev.target && (
                    <motion.div
                      className="rg-audit__detail"
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={reduce ? INSTANT : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <code>
                        {ev.actorType ?? "actor"}: {ev.actor} → {ev.target} [{ev.outcome}]
                      </code>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </div>
  )
}

export default AuditTrail
