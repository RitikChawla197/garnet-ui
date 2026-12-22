"use client"

import * as React from "react"
import "./popover.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type Side = "top" | "bottom" | "left" | "right"
export type Align = "start" | "center" | "end"

export interface PopoverProps {
  trigger: React.ReactNode
  children: React.ReactNode
  side?: Side
  align?: Align
  /** Gap between trigger and panel, in px. */
  offset?: number
  /** Keep inside the viewport by flipping and sliding. */
  collision?: boolean
  showArrow?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  label?: string
  className?: string
}

const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" }

interface Placed { top: number; left: number; side: Side; arrow: number }

/**
 * Positioning without a dependency. Measure, try the asked-for side, flip
 * to the opposite when it does not fit, then slide along the cross axis so
 * the panel stays on screen — which is what stops a popover near the edge
 * from hanging half out of the window.
 */
function place(
  anchor: DOMRect,
  panel: { width: number; height: number },
  side: Side,
  align: Align,
  offset: number,
  collision: boolean,
  pad = 8,
): Placed {
  const vw = window.innerWidth
  const vh = window.innerHeight

  const room = {
    top: anchor.top,
    bottom: vh - anchor.bottom,
    left: anchor.left,
    right: vw - anchor.right,
  }

  let used = side
  if (collision) {
    const need = side === "top" || side === "bottom" ? panel.height + offset : panel.width + offset
    if (room[side] < need && room[OPPOSITE[side]] >= need) used = OPPOSITE[side]
  }

  const vertical = used === "top" || used === "bottom"
  let top: number
  let left: number

  if (vertical) {
    top = used === "top" ? anchor.top - panel.height - offset : anchor.bottom + offset
    left =
      align === "start"
        ? anchor.left
        : align === "end"
          ? anchor.right - panel.width
          : anchor.left + anchor.width / 2 - panel.width / 2
  } else {
    left = used === "left" ? anchor.left - panel.width - offset : anchor.right + offset
    top =
      align === "start"
        ? anchor.top
        : align === "end"
          ? anchor.bottom - panel.height
          : anchor.top + anchor.height / 2 - panel.height / 2
  }

  if (collision) {
    if (vertical) {
      left = Math.min(Math.max(pad, left), vw - panel.width - pad)
      top = Math.min(Math.max(pad, top), vh - panel.height - pad)
    } else {
      top = Math.min(Math.max(pad, top), vh - panel.height - pad)
      left = Math.min(Math.max(pad, left), vw - panel.width - pad)
    }
  }

  // The arrow tracks the anchor's centre, not the panel's, so it still
  // points at the trigger after the panel has been slid sideways.
  const arrow = vertical
    ? Math.min(Math.max(12, anchor.left + anchor.width / 2 - left), panel.width - 12)
    : Math.min(Math.max(12, anchor.top + anchor.height / 2 - top), panel.height - 12)

  return { top, left, side: used, arrow }
}

export function Popover({
  trigger,
  children,
  side = "bottom",
  align = "center",
  offset = 8,
  collision = true,
  showArrow = true,
  open: openProp,
  onOpenChange,
  label = "More information",
  className,
}: PopoverProps) {
  const reduce = useReducedMotion()
  const id = React.useId()

  const controlled = openProp !== undefined
  const [internal, setInternal] = React.useState(false)
  const open = controlled ? openProp : internal

  const [placed, setPlaced] = React.useState<Placed | null>(null)

  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!controlled) setInternal(next)
      onOpenChange?.(next)
    },
    [controlled, onOpenChange],
  )

  const reposition = React.useCallback(() => {
    const t = triggerRef.current
    const p = panelRef.current
    if (!t || !p) return
    setPlaced(
      place(
        t.getBoundingClientRect(),
        { width: p.offsetWidth, height: p.offsetHeight },
        side,
        align,
        offset,
        collision,
      ),
    )
  }, [align, collision, offset, side])

  React.useLayoutEffect(() => {
    if (!open) {
      setPlaced(null)
      return
    }
    reposition()
  }, [open, reposition])

  React.useEffect(() => {
    if (!open) return
    const onScroll = () => reposition()
    // Capture phase so scrolling in any ancestor is seen, not just the window.
    window.addEventListener("scroll", onScroll, true)
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("resize", onScroll)
    }
  }, [open, reposition])

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (panelRef.current?.contains(t) || triggerRef.current?.contains(t)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, setOpen])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={["rg-pop__trigger", className].filter(Boolean).join(" ")}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            id={id}
            className="rg-pop"
            role="dialog"
            aria-label={label}
            data-side={placed?.side ?? side}
            style={{
              top: placed?.top ?? -9999,
              left: placed?.left ?? -9999,
              // Hidden until measured, so the first frame is never in the
              // wrong place.
              visibility: placed ? "visible" : "hidden",
            }}
            initial={reduce ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            {showArrow && placed ? (
              <span
                className="rg-pop__arrow"
                aria-hidden="true"
                style={
                  placed.side === "top" || placed.side === "bottom"
                    ? { left: placed.arrow }
                    : { top: placed.arrow }
                }
              />
            ) : null}
            <div className="rg-pop__body">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}

export default Popover
