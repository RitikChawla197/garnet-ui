"use client"

import * as React from "react"
import "./spring-bottom-sheet.css"
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react"

export type SheetDetent = "closed" | "peek" | "full"

export interface SpringBottomSheetProps {
  defaultDetent?: SheetDetent
  title?: string
  className?: string
}

const SHEET_SPRING = { type: "spring", stiffness: 360, damping: 32, mass: 0.78 } as const
const INSTANT = { duration: 0 } as const

/**
 * Spring Bottom Sheet — Velocity-aware draggable sheet with snap detents,
 * scaled backdrop chrome, and crisp hairline drag ergonomics.
 */
export function SpringBottomSheet({
  defaultDetent = "peek",
  title = "Deployment Options",
  className = "",
}: SpringBottomSheetProps) {
  const reduced = Boolean(useReducedMotion())
  const [detent, setDetent] = React.useState<SheetDetent>(defaultDetent)
  const isOpen = detent !== "closed"

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.velocity.y > 320 || info.offset.y > 46) {
      setDetent((cur) => (cur === "full" ? "peek" : "closed"))
    } else if (info.velocity.y < -280 || info.offset.y < -36) {
      setDetent("full")
    }
  }

  return (
    <div className={`rg-sbs ${className}`.trim()}>
      <div className="rg-sbs__device">
        {/* Underlying view scales down cleanly while sheet rises */}
        <motion.div
          className="rg-sbs__backdrop-view"
          animate={
            reduced
              ? undefined
              : {
                  scale: isOpen ? 0.94 : 1,
                  opacity: isOpen ? 0.45 : 1,
                }
          }
          transition={reduced ? INSTANT : SHEET_SPRING}
        >
          <span className="rg-sbs__eyebrow">Edge Console</span>
          <button type="button" className="rg-sbs__open" onClick={() => setDetent("peek")}>
            Open Sheet ↑
          </button>
        </motion.div>

        <AnimatePresence>
          {isOpen ? (
            <motion.div
              key="sheet"
              className="rg-sbs__sheet"
              data-detent={detent}
              initial={reduced ? { opacity: 1 } : { y: "100%" }}
              animate={{
                y: detent === "full" ? "10%" : "42%",
                opacity: 1,
              }}
              exit={reduced ? { opacity: 0 } : { y: "100%" }}
              drag={reduced ? false : "y"}
              dragConstraints={{ top: 0, bottom: 110 }}
              dragElastic={0.18}
              onDragEnd={handleDragEnd}
              transition={reduced ? INSTANT : SHEET_SPRING}
            >
              <div className="rg-sbs__grab" aria-hidden="true" />
              <div className="rg-sbs__head">
                <span className="rg-sbs__title">{title}</span>
                <div className="rg-sbs__detents">
                  <button
                    type="button"
                    data-active={detent === "peek" ? "on" : undefined}
                    onClick={() => setDetent("peek")}
                  >
                    Peek
                  </button>
                  <button
                    type="button"
                    data-active={detent === "full" ? "on" : undefined}
                    onClick={() => setDetent("full")}
                  >
                    Full
                  </button>
                  <button type="button" onClick={() => setDetent("closed")}>
                    ×
                  </button>
                </div>
              </div>
              <p className="rg-sbs__copy">
                Drag handle vertically or switch detents. Flick downward to dismiss cleanly.
              </p>
              <div className="rg-sbs__kv">
                <span>Target</span>
                <span>production / sfo-01</span>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default SpringBottomSheet
