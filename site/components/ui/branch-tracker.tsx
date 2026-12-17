"use client"

import * as React from "react"
import "./branch-tracker.css"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

export interface BranchTrackerItem {
  id: string
  label: string
  /** Branch nesting depth (0 = main spine, 1+ = indented sub-branch). Defaults to 0. */
  depth?: number
}

export interface BranchTrackerProps {
  /** Ordered branch headings/sections to track. */
  items: BranchTrackerItem[]
  /** Optional scroll container ref. Omit to bind to window scroll. */
  containerRef?: React.RefObject<HTMLElement | null>
  /** Focal scroll offset from container/window top in pixels. Defaults to 64. */
  offset?: number
  /** Horizontal indentation per depth level in pixels. Defaults to 12. */
  indent?: number
  /** Compact header label. Defaults to "Branch Tracker". */
  title?: string
  /** Keep HUD pill in quiet standby chip until scrolled or clicked. Defaults to true. */
  activateOnScroll?: boolean
  className?: string
}

const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const CURSOR_SPRING = { type: "spring", stiffness: 360, damping: 30, mass: 0.55 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const
const INSTANT = { duration: 0 } as const

function padTwo(n: number) {
  return String(n).padStart(2, "0")
}

/**
 * Branch Tracker — Original Garnet UI optical vernier tick rail with spring-gliding
 * capsule cursor and scroll-activated Standby-to-Live odometer HUD.
 */
export function BranchTracker({
  items,
  containerRef,
  offset = 64,
  indent = 12,
  title = "Branch Tracker",
  activateOnScroll = true,
  className = "",
}: BranchTrackerProps) {
  const reduceMotion = Boolean(useReducedMotion())
  const rowRefs = React.useRef<(HTMLLIElement | null)[]>([])
  const pinned = React.useRef<number | null>(null)
  const userScrolled = React.useRef(false)
  const prevActiveRef = React.useRef(0)

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [activated, setActivated] = React.useState(!activateOnScroll)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [cursorBox, setCursorBox] = React.useState({ y: 4, h: 18 })

  const cursorY = useMotionValue(4)
  const cursorH = useMotionValue(18)
  const smoothY = useSpring(cursorY, CURSOR_SPRING)
  const smoothH = useSpring(cursorH, CURSOR_SPRING)

  const measureRow = React.useCallback(
    (idx: number) => {
      const row = rowRefs.current[idx]
      if (!row) return
      const y = row.offsetTop + 4
      const h = Math.max(14, row.offsetHeight - 8)
      cursorY.set(y)
      cursorH.set(h)
      setCursorBox({ y, h })
    },
    [cursorY, cursorH],
  )

  React.useLayoutEffect(() => {
    measureRow(activeIndex)
    const onResize = () => measureRow(activeIndex)
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [activeIndex, items.length, measureRow])

  const commitIndex = React.useCallback(
    (idx: number) => {
      const clamped = Math.min(Math.max(0, items.length - 1), Math.max(0, idx))
      if (clamped !== prevActiveRef.current) {
        setDirection(clamped > prevActiveRef.current ? 1 : -1)
        prevActiveRef.current = clamped
        setActiveIndex(clamped)
      }
    },
    [items.length],
  )

  const sync = React.useCallback(() => {
    if (!items.length) return
    const scroller = containerRef?.current
    const scrollTop = scroller ? scroller.scrollTop : window.scrollY

    if (activateOnScroll) {
      setActivated(scrollTop > 10 || pinned.current !== null)
    }

    if (pinned.current !== null) {
      commitIndex(pinned.current)
      return
    }

    const viewHeight = scroller ? scroller.clientHeight : window.innerHeight
    const scrollHeight = scroller
      ? scroller.scrollHeight
      : document.documentElement.scrollHeight
    const originTop = scroller ? scroller.getBoundingClientRect().top : 0

    const remaining = Math.max(0, scrollHeight - viewHeight - scrollTop)
    const line = Math.min(offset, scrollTop)
    const anchor = line + Math.max(0, viewHeight - line - remaining)

    let candidate = 0
    for (let i = 0; i < items.length; i += 1) {
      const el = document.getElementById(items[i].id)
      if (!el) continue
      const top = el.getBoundingClientRect().top - originTop
      if (top <= anchor) candidate = i
    }
    commitIndex(candidate)
  }, [activateOnScroll, commitIndex, containerRef, items, offset])

  React.useEffect(() => {
    sync()
    const scroller = containerRef?.current ?? window
    const onIntent = () => {
      userScrolled.current = true
    }
    const onScroll = () => {
      if (pinned.current !== null && userScrolled.current) pinned.current = null
      sync()
    }
    scroller.addEventListener("scroll", onScroll, { passive: true })
    scroller.addEventListener("wheel", onIntent, { passive: true })
    scroller.addEventListener("touchstart", onIntent, { passive: true })
    scroller.addEventListener("pointerdown", onIntent)
    window.addEventListener("keydown", onIntent)
    window.addEventListener("resize", sync)
    return () => {
      scroller.removeEventListener("scroll", onScroll)
      scroller.removeEventListener("wheel", onIntent)
      scroller.removeEventListener("touchstart", onIntent)
      scroller.removeEventListener("pointerdown", onIntent)
      window.removeEventListener("keydown", onIntent)
      window.removeEventListener("resize", sync)
    }
  }, [containerRef, sync])

  const select = (index: number) => {
    const clamped = Math.min(items.length - 1, Math.max(0, index))
    const targetItem = items[clamped]
    if (!targetItem) return
    pinned.current = clamped
    userScrolled.current = false
    setActivated(true)
    commitIndex(clamped)
    const el = document.getElementById(targetItem.id)
    if (!el) return
    const scroller = containerRef?.current
    const top = scroller
      ? el.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop
      : el.getBoundingClientRect().top + window.scrollY
    ;(scroller ?? window).scrollTo({
      top: Math.max(0, top - offset),
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }

  const progressPct = items.length > 1 ? (activeIndex / (items.length - 1)) * 100 : 100

  return (
    <nav
      data-slot="branch-tracker"
      data-active={activated ? "on" : "standby"}
      aria-label={title}
      className={`rg-brt ${className}`.trim()}
    >
      {/* Top Header + Standby-to-Live Morphing Odometer Pill */}
      <div className="rg-brt__head">
        <span className="rg-brt__title">
          <span className="rg-brt__title-dot" data-active={activated ? "on" : undefined} aria-hidden="true" />
          <span>{title}</span>
        </span>

        <div className="rg-brt__hud" data-active={activated ? "on" : "standby"}>
          <AnimatePresence mode="wait" initial={false}>
            {activated ? (
              <motion.div
                key="live"
                className="rg-brt__hud-live"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, scale: 0.92, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.92, filter: "blur(4px)" }
                }
                transition={reduceMotion ? INSTANT : SWAP_SPRING}
              >
                <motion.button
                  type="button"
                  className="rg-brt__step"
                  aria-label="Previous branch"
                  disabled={activeIndex <= 0}
                  whileTap={reduceMotion || activeIndex <= 0 ? undefined : { scale: 0.88 }}
                  transition={PRESS_SPRING}
                  onClick={() => select(activeIndex - 1)}
                >
                  <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.5 7.5L6 4l3.5 3.5" />
                  </svg>
                </motion.button>

                <span className="rg-brt__count" aria-live="polite">
                  <span className="rg-brt__count-cur-slot">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={activeIndex}
                        className="rg-brt__count-cur"
                        initial={
                          reduceMotion
                            ? false
                            : { opacity: 0, y: direction * 8, filter: "blur(3px)" }
                        }
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -direction * 8, filter: "blur(3px)" }
                        }
                        transition={reduceMotion ? INSTANT : SWAP_SPRING}
                      >
                        {padTwo(activeIndex + 1)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className="rg-brt__count-tot">/{padTwo(items.length)}</span>
                </span>

                <motion.button
                  type="button"
                  className="rg-brt__step"
                  aria-label="Next branch"
                  disabled={activeIndex >= items.length - 1}
                  whileTap={
                    reduceMotion || activeIndex >= items.length - 1 ? undefined : { scale: 0.88 }
                  }
                  transition={PRESS_SPRING}
                  onClick={() => select(activeIndex + 1)}
                >
                  <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.5 4.5L6 8l3.5-3.5" />
                  </svg>
                </motion.button>
              </motion.div>
            ) : (
              <motion.button
                key="standby"
                type="button"
                className="rg-brt__hud-standby"
                onClick={() => select(0)}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, scale: 0.92, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.92, filter: "blur(4px)" }
                }
                transition={reduceMotion ? INSTANT : SWAP_SPRING}
              >
                <span>Standby</span>
                <span className="rg-brt__standby-idx">{padTwo(items.length)}</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Vernier Tick Ruler + Spring-Gliding Active Capsule + Bare Labels */}
      <div className="rg-brt__body">
        <div className="rg-brt__ruler" aria-hidden="true">
          <span className="rg-brt__ruler-line" />
          <motion.span
            className="rg-brt__ruler-fill"
            animate={{ height: `${Math.max(8, progressPct)}%` }}
            transition={reduceMotion ? INSTANT : CURSOR_SPRING}
          />
          <motion.span
            className="rg-brt__cursor"
            style={
              reduceMotion
                ? { y: cursorBox.y, height: cursorBox.h }
                : { y: smoothY, height: smoothH }
            }
            data-active={activated ? "on" : undefined}
          />
        </div>

        <ul className="rg-brt__list">
          {items.map((item, i) => {
            const isActive = i === activeIndex
            const depth = item.depth ?? 0
            return (
              <li
                key={item.id}
                ref={(el) => {
                  rowRefs.current[i] = el
                }}
                className="rg-brt__row"
              >
                <button
                  type="button"
                  onClick={() => select(i)}
                  aria-current={isActive ? "location" : undefined}
                  className="rg-brt__btn"
                  data-active={isActive ? "on" : undefined}
                  data-reached={i <= activeIndex ? "on" : undefined}
                  style={{ paddingLeft: 10 + depth * indent }}
                >
                  <span
                    className="rg-brt__tick"
                    data-depth={depth}
                    data-active={isActive ? "on" : undefined}
                    aria-hidden="true"
                  />
                  <span className="rg-brt__label">{item.label}</span>
                  <span className="rg-brt__num" aria-hidden="true">
                    {padTwo(i + 1)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

export default BranchTracker
