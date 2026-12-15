"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import "./liquid-tooltip.css"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

export type LiquidTooltipPlacement = "top" | "bottom" | "left" | "right"

export interface LiquidTooltipProps {
  /** Text or node rendered inside the floating bubble. */
  text: React.ReactNode
  /** Optional keyboard shortcut badge (e.g. "Ctrl+K"). */
  shortcut?: string
  /** Preferred side relative to the trigger. Auto-flips near viewport edges. */
  placement?: LiquidTooltipPlacement
  /** Disable tooltip opening while still rendering children. */
  disabled?: boolean
  className?: string
  popupClassName?: string
  children: React.ReactNode
}

interface AnchorCoords {
  left: number
  top: number
  width: number
  height: number
}

const INSTANT = { duration: 0 } as const
const POP = { type: "spring" as const, duration: 0.42, bounce: 0.24 }
const TRACK = { stiffness: 150, damping: 18, mass: 0.12 } as const
const GAP = 10
const EDGE = 12

function portalStyle(placement: LiquidTooltipPlacement, c: AnchorCoords, shift: number): React.CSSProperties {
  if (placement === "bottom") {
    return { left: c.left + c.width / 2 + shift, top: c.top + c.height + GAP, transform: "translate(-50%, 0)" }
  }
  if (placement === "left") {
    return { left: c.left - GAP, top: c.top + c.height / 2, transform: "translate(-100%, -50%)" }
  }
  if (placement === "right") {
    return { left: c.left + c.width + GAP, top: c.top + c.height / 2, transform: "translate(0, -50%)" }
  }
  return { left: c.left + c.width / 2 + shift, top: c.top - GAP, transform: "translate(-50%, -100%)" }
}

export function LiquidTooltip({
  text,
  shortcut,
  placement = "top",
  disabled = false,
  className = "",
  popupClassName = "",
  children,
}: LiquidTooltipProps) {
  const [open, setOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const [side, setSide] = React.useState<LiquidTooltipPlacement>(placement)
  const [coords, setCoords] = React.useState<AnchorCoords>({ left: 0, top: 0, width: 0, height: 0 })
  const [popupWidth, setPopupWidth] = React.useState(0)
  const triggerRef = React.useRef<HTMLSpanElement | null>(null)
  const reduce = useReducedMotion()
  const tipId = React.useId()

  const pointerOffset = useMotionValue(0)
  const smoothOffset = useSpring(pointerOffset, TRACK)
  const rotate = useSpring(useTransform(pointerOffset, [-100, 100], [-22, 22]), TRACK)

  const measurePopup = React.useCallback((el: HTMLDivElement | null) => {
    if (el) setPopupWidth(el.offsetWidth)
  }, [])

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    setSide(placement)
  }, [placement])

  const updatePosition = React.useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setCoords({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })

    const space: Record<LiquidTooltipPlacement, number> = {
      left: rect.left,
      right: window.innerWidth - rect.right,
      top: rect.top,
      bottom: window.innerHeight - rect.bottom,
    }
    const opposite: Record<LiquidTooltipPlacement, LiquidTooltipPlacement> = {
      top: "bottom",
      bottom: "top",
      left: "right",
      right: "left",
    }
    const threshold = placement === "left" || placement === "right" ? 140 : 58
    const flip = opposite[placement]
    setSide(space[placement] < threshold && space[flip] > space[placement] ? flip : placement)
  }, [placement])

  React.useEffect(() => {
    if (!open) return
    updatePosition()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        pointerOffset.set(0)
      }
    }
    window.addEventListener("scroll", updatePosition, true)
    window.addEventListener("resize", updatePosition)
    window.addEventListener("keydown", onKey, true)
    return () => {
      window.removeEventListener("scroll", updatePosition, true)
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("keydown", onKey, true)
    }
  }, [open, updatePosition, pointerOffset])

  const isVertical = side === "top" || side === "bottom"
  let shift = 0
  if (isVertical && popupWidth && typeof window !== "undefined") {
    const center = coords.left + coords.width / 2
    const half = popupWidth / 2
    const min = EDGE + half
    const max = window.innerWidth - EDGE - half
    shift = Math.min(Math.max(center, min), Math.max(min, max)) - center
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reduce) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (isVertical) {
      pointerOffset.set(e.clientX - rect.left - rect.width / 2)
    } else {
      pointerOffset.set(e.clientY - rect.top - rect.height / 2)
    }
  }

  const close = () => {
    setOpen(false)
    pointerOffset.set(0)
  }

  const enterOffset =
    side === "top"
      ? { y: 6 }
      : side === "bottom"
        ? { y: -6 }
        : side === "left"
          ? { x: 6 }
          : { x: -6 }

  const trackStyle = reduce
    ? undefined
    : isVertical
      ? { x: smoothOffset, rotate }
      : { y: smoothOffset, rotate }

  return (
    <>
      <span
        ref={triggerRef}
        className={`rg-lt ${className}`}
        aria-describedby={open && !disabled ? tipId : undefined}
        onMouseEnter={() => {
          if (disabled) return
          if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) return
          updatePosition()
          setOpen(true)
        }}
        onMouseLeave={close}
        onMouseMove={handleMouseMove}
        onFocus={(e) => {
          if (disabled) return
          const target = e.target as HTMLElement | null
          if (!target || !target.matches(":focus-visible")) return
          updatePosition()
          setOpen(true)
        }}
        onBlur={close}
        onPointerDown={close}
      >
        {children}
      </span>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && !disabled && (
              <div className="rg-lt__portal" style={portalStyle(side, coords, shift)}>
                <motion.div
                  ref={measurePopup}
                  id={tipId}
                  role="tooltip"
                  className={`rg-lt__bubble ${popupClassName}`}
                  data-side={side}
                  style={trackStyle}
                  initial={
                    reduce
                      ? false
                      : { opacity: 0, scale: 0.9, filter: "blur(4px)", ...enterOffset }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px)",
                    x: 0,
                    y: 0,
                    transition: reduce ? INSTANT : POP,
                  }}
                  exit={
                    reduce
                      ? { opacity: 0, transition: INSTANT }
                      : {
                          opacity: 0,
                          scale: 0.92,
                          filter: "blur(4px)",
                          ...enterOffset,
                          transition: { duration: 0.13, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                >
                  <span className="rg-lt__text">{text}</span>
                  {shortcut && <kbd className="rg-lt__kbd">{shortcut}</kbd>}
                  <span
                    className={`rg-lt__arrow rg-lt__arrow--${side}`}
                    style={shift ? { marginLeft: -shift } : undefined}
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

export default LiquidTooltip
