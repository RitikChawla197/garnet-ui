"use client"

import * as React from "react"
import "./toast-stack.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type ToastTone = "info" | "success" | "warning" | "error"

export interface ToastItem {
  id: string
  title: string
  description?: string
  tone?: ToastTone
}

export interface ToastStackProps {
  items: ToastItem[]
  onDismiss?: (id: string) => void
  onEnqueue?: () => void
  maxVisible?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const POP = { type: "spring" as const, duration: 0.36, bounce: 0.2 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function ToastStack({
  items,
  onDismiss,
  onEnqueue,
  maxVisible = 3,
  className = "",
}: ToastStackProps) {
  const reduce = useReducedMotion()
  const [expanded, setExpanded] = React.useState(false)
  const visible = items.slice(0, maxVisible)

  return (
    <div
      className={`rg-tst ${className}`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="rg-tst__bar">
        <span className="rg-tst__count">{items.length} queued</span>
        <div className="rg-tst__controls">
          <button
            type="button"
            className="rg-tst__fan"
            aria-pressed={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Collapse" : "Expand"}
          </button>
          {onEnqueue && (
            <motion.button
              type="button"
              className="rg-tst__add"
              onClick={onEnqueue}
              whileTap={reduce ? undefined : { scale: 0.95 }}
              transition={PRESS}
            >
              + Push toast
            </motion.button>
          )}
        </div>
      </div>

      <div className="rg-tst__stack" data-expanded={expanded ? "on" : undefined}>
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.length === 0 ? (
            <motion.div
              key="empty"
              className="rg-tst__empty"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Queue clear — push a notification to inspect stacking.
            </motion.div>
          ) : (
            visible.map((toast, idx) => {
              const offset = expanded ? idx * 52 : idx * 11
              const scale = expanded ? 1 : 1 - idx * 0.045
              return (
                <motion.div
                  key={toast.id}
                  layout
                  drag={reduce ? false : "x"}
                  dragConstraints={{ left: -120, right: 120 }}
                  dragElastic={0.45}
                  onDragEnd={(_, info) => {
                    if (Math.abs(info.offset.x) > 58) {
                      onDismiss?.(toast.id)
                    }
                  }}
                  className="rg-tst__card"
                  data-tone={toast.tone ?? "info"}
                  style={{ zIndex: visible.length - idx }}
                  initial={reduce ? false : { opacity: 0, y: 12, scale: 0.94, filter: "blur(3px)" }}
                  animate={{
                    opacity: expanded ? 1 : 1 - idx * 0.14,
                    y: offset,
                    scale,
                    filter: "blur(0px)",
                  }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: 40, filter: "blur(3px)" }}
                  transition={reduce ? INSTANT : POP}
                >
                  <span className="rg-tst__dot" aria-hidden="true" />
                  <div className="rg-tst__copy">
                    <span className="rg-tst__title">{toast.title}</span>
                    {toast.description && <span className="rg-tst__desc">{toast.description}</span>}
                  </div>
                  {onDismiss && (
                    <button
                      type="button"
                      className="rg-tst__close"
                      onClick={() => onDismiss(toast.id)}
                      aria-label={`Dismiss ${toast.title}`}
                    >
                      ×
                    </button>
                  )}
                </motion.div>
              )
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
