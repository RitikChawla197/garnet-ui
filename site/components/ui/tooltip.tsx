"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import "./tooltip.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type TooltipSide = "top" | "bottom"

export interface TooltipProps {
  /** Content displayed inside the floating tooltip bubble. */
  content: React.ReactNode
  /** Keyboard shortcut badge shown beside the text (e.g. "Ctrl+K"). */
  shortcut?: string
  /** Preferred placement relative to the trigger. Flips if near viewport edge. */
  side?: TooltipSide
  /** Delay in ms before appearing on hover. Default 220. */
  delay?: number
  disabled?: boolean
  className?: string
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>
}

interface TipCoords {
  left: number
  top: number
  side: TooltipSide
  arrowOffset: number
}

const NAV_KEYS = new Set(["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"])
let lastInputWasNavKey = false
let modalityBound = false

function bindModalityTracker() {
  if (modalityBound || typeof window === "undefined") return
  modalityBound = true
  window.addEventListener(
    "keydown",
    (e) => {
      lastInputWasNavKey = NAV_KEYS.has(e.key)
    },
    true,
  )
  window.addEventListener(
    "pointerdown",
    () => {
      lastInputWasNavKey = false
    },
    true,
  )
}

export function Tooltip({
  content,
  shortcut,
  side = "top",
  delay = 220,
  disabled = false,
  className = "",
  children,
}: TooltipProps) {
  const [open, setOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const [pos, setPos] = React.useState<TipCoords>({
    left: 0,
    top: 0,
    side,
    arrowOffset: 0,
  })
  const anchorRef = React.useRef<HTMLElement | null>(null)
  const openTimer = React.useRef<number | undefined>(undefined)
  const tipId = React.useId()
  const reduce = useReducedMotion()

  React.useEffect(() => {
    bindModalityTracker()
    setMounted(true)
    return () => window.clearTimeout(openTimer.current)
  }, [])

  const measure = React.useCallback(() => {
    const el = anchorRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const resolvedSide: TooltipSide =
      side === "top" && rect.top < 54
        ? "bottom"
        : side === "bottom" && window.innerHeight - rect.bottom < 54
          ? "top"
          : side
    const center = rect.left + rect.width / 2
    const pad = 16
    const approxHalf = 90
    const clampedX = Math.max(pad + approxHalf, Math.min(window.innerWidth - pad - approxHalf, center))
    setPos({
      left: clampedX,
      top: resolvedSide === "top" ? rect.top - 9 : rect.bottom + 9,
      side: resolvedSide,
      arrowOffset: Math.max(-44, Math.min(44, center - clampedX)),
    })
  }, [side])

  const show = (immediate = false) => {
    if (disabled) return
    window.clearTimeout(openTimer.current)
    if (immediate) {
      measure()
      setOpen(true)
    } else {
      openTimer.current = window.setTimeout(() => {
        measure()
        setOpen(true)
      }, delay)
    }
  }

  const hide = () => {
    window.clearTimeout(openTimer.current)
    setOpen(false)
  }

  React.useEffect(() => {
    if (!open) return
    const update = () => measure()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide()
    }
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    window.addEventListener("keydown", onKeyDown, true)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
      window.removeEventListener("keydown", onKeyDown, true)
    }
  }, [open, measure])

  const childProps = children.props
  const merged = React.cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      anchorRef.current = node
      const childRef = (children as { ref?: React.Ref<HTMLElement> }).ref
      if (typeof childRef === "function") childRef(node)
      else if (childRef && typeof childRef === "object") {
        (childRef as React.MutableRefObject<HTMLElement | null>).current = node
      }
    },
    "aria-describedby": open ? tipId : childProps["aria-describedby"],
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      childProps.onMouseEnter?.(e)
      show(false)
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      childProps.onMouseLeave?.(e)
      hide()
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      childProps.onFocus?.(e)
      if (lastInputWasNavKey && e.currentTarget.matches(":focus-visible")) {
        show(true)
      }
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      childProps.onBlur?.(e)
      hide()
    },
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      childProps.onPointerDown?.(e)
      lastInputWasNavKey = false
      hide()
    },
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      childProps.onClick?.(e)
      hide()
    },
  } as React.HTMLAttributes<HTMLElement>)

  const offsetY = pos.side === "top" ? 5 : -5

  return (
    <>
      {merged}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && !disabled && (
              <div
                className="rg-tip__portal"
                style={{
                  left: pos.left,
                  top: pos.top,
                  transform: pos.side === "top" ? "translate(-50%, -100%)" : "translate(-50%, 0)",
                }}
              >
                <motion.div
                  id={tipId}
                  role="tooltip"
                  className={`rg-tip ${className}`}
                  data-side={pos.side}
                  initial={reduce ? false : { opacity: 0, y: offsetY, scale: 0.94, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: offsetY,
                          scale: 0.96,
                          filter: "blur(3px)",
                          transition: { duration: 0.12, ease: "easeOut" },
                        }
                  }
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 540, damping: 34, mass: 0.55 }
                  }
                >
                  <span className="rg-tip__text">{content}</span>
                  {shortcut && <kbd className="rg-tip__kbd">{shortcut}</kbd>}
                  <span
                    className={`rg-tip__arrow ${pos.side === "bottom" ? "rg-tip__arrow--bottom" : ""}`}
                    style={{ left: `calc(50% + ${pos.arrowOffset}px)` }}
                    aria-hidden="true"
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  )
}

export default Tooltip
