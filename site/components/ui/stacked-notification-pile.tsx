"use client"

import * as React from "react"
import "./stacked-notification-pile.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface PileNotification {
  id: string
  title: string
  body: string
  time: string
  tag?: string
  unread?: boolean
}

export interface StackedNotificationPileProps {
  items?: PileNotification[]
  /** Header label above the pile. */
  heading?: string
  defaultExpanded?: boolean
  onDismiss?: (id: string) => void
  className?: string
}

const DEFAULT_ITEMS: PileNotification[] = [
  {
    id: "n1",
    title: "Production deploy verified",
    body: "112 registry manifests passed integrity checks across all 6 edge regions.",
    time: "Just now",
    tag: "Edge",
    unread: true,
  },
  {
    id: "n2",
    title: "Policy gate approved",
    body: "Saurabh approved schema diff for animated-globe v2.1.",
    time: "4m ago",
    tag: "Review",
    unread: true,
  },
  {
    id: "n3",
    title: "Token quota healthy",
    body: "Monthly stream consumption is at 38% across active workspaces.",
    time: "18m ago",
    tag: "Usage",
  },
]

const PILE_SPRING = { type: "spring", stiffness: 380, damping: 28, mass: 0.72 } as const
const INSTANT = { duration: 0 } as const

/**
 * Stacked Notification / Card Pile — Depth-stacked 3-card inbox pile that fans
 * open into a scrollable feed on click and collapses back with spring physics.
 */
export function StackedNotificationPile({
  items: initialItems = DEFAULT_ITEMS,
  heading = "Inbox",
  defaultExpanded = false,
  onDismiss,
  className = "",
}: StackedNotificationPileProps) {
  const reduced = Boolean(useReducedMotion())
  const [items, setItems] = React.useState(initialItems)
  const [expanded, setExpanded] = React.useState(defaultExpanded)

  React.useEffect(() => {
    setItems(initialItems)
  }, [initialItems])

  const dismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setItems((prev) => prev.filter((item) => item.id !== id))
    onDismiss?.(id)
  }

  const restore = () => setItems(initialItems)

  return (
    <div className={`rg-snp ${className}`.trim()} data-expanded={expanded ? "on" : undefined}>
      <div className="rg-snp__head">
        <div className="rg-snp__title-row">
          <span className="rg-snp__heading">{heading}</span>
          <span className="rg-snp__count">{items.length}</span>
        </div>

        <div className="rg-snp__controls">
          {items.length < initialItems.length ? (
            <button type="button" className="rg-snp__ctl" onClick={restore}>
              Reset
            </button>
          ) : null}
          {items.length > 0 ? (
            <button
              type="button"
              className="rg-snp__ctl"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Collapse" : "Fan out"}
            </button>
          ) : null}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rg-snp__empty">All caught up. No pending alerts.</div>
      ) : expanded ? (
        <motion.div
          className="rg-snp__list"
          initial={reduced ? undefined : { opacity: 0, filter: "blur(3px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={reduced ? INSTANT : PILE_SPRING}
        >
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout={!reduced}
                className="rg-snp__card rg-snp__card--flat"
                initial={reduced ? undefined : { opacity: 0, y: 8, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? undefined : { opacity: 0, x: 16, filter: "blur(3px)" }}
                transition={reduced ? INSTANT : PILE_SPRING}
              >
                <div className="rg-snp__card-top">
                  <span className="rg-snp__item-title">
                    {item.unread ? <span className="rg-snp__dot" aria-hidden="true" /> : null}
                    {item.title}
                  </span>
                  <button
                    type="button"
                    className="rg-snp__dismiss"
                    aria-label={`Dismiss ${item.title}`}
                    onClick={(e) => dismiss(item.id, e)}
                  >
                    ×
                  </button>
                </div>
                <p className="rg-snp__item-body">{item.body}</p>
                <div className="rg-snp__card-foot">
                  {item.tag ? <span className="rg-snp__tag">{item.tag}</span> : <span />}
                  <span className="rg-snp__time">{item.time}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          className="rg-snp__pile"
          aria-expanded={false}
          aria-label={`Expand ${items.length} stacked notifications`}
          onClick={() => setExpanded(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              setExpanded(true)
            }
          }}
        >
          {items.slice(0, 3).map((item, idx) => (
            <motion.div
              key={item.id}
              className="rg-snp__card rg-snp__card--stacked"
              style={{ zIndex: 3 - idx }}
              animate={
                reduced
                  ? { y: idx * 8, scale: 1 - idx * 0.045 }
                  : {
                      y: idx * 9,
                      scale: 1 - idx * 0.045,
                      opacity: 1 - idx * 0.16,
                    }
              }
              transition={reduced ? INSTANT : PILE_SPRING}
            >
              <div className="rg-snp__card-top">
                <span className="rg-snp__item-title">
                  {item.unread ? <span className="rg-snp__dot" aria-hidden="true" /> : null}
                  {item.title}
                </span>
                <span className="rg-snp__time">{item.time}</span>
              </div>
              <p className="rg-snp__item-body rg-snp__item-body--clamp">{item.body}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default StackedNotificationPile
