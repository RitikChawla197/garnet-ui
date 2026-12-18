"use client"

import * as React from "react"
import "./selection-frame.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type SelectionFrameCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right"

export interface SelectionFrameProps {
  children: React.ReactNode
  /** Show the frame. "hover" reveals it on pointer over or keyboard focus. */
  active?: boolean | "hover"
  /** Accent for the border, handles and label. Defaults to the theme accent. */
  color?: string
  /** Label text. Omit and the live pixel size is shown instead. */
  label?: string
  /** Which corner the label sits against. */
  labelCorner?: SelectionFrameCorner
  /** Draw the four square corner handles. Defaults to true. */
  handles?: boolean
  /** Hide the label entirely. */
  hideLabel?: boolean
  className?: string
}

const POP = { type: "spring" as const, stiffness: 520, damping: 34, mass: 0.6 }

/**
 * Selection Frame — the design-tool selection rectangle, around any element.
 *
 * A 1px accent border with square corner handles and a size badge, the way a
 * canvas editor marks what is selected. Useful for hero mockups that want to
 * look like live design files, and for presence UI where a peer's selection
 * needs outlining.
 *
 * The size badge measures the child through a ResizeObserver, so it stays
 * truthful when the element reflows rather than showing a figure baked in at
 * render time.
 */
export function SelectionFrame({
  children,
  active = true,
  color,
  label,
  labelCorner = "top-left",
  handles = true,
  hideLabel = false,
  className = "",
}: SelectionFrameProps) {
  const reduce = Boolean(useReducedMotion())
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null)
  const [hovered, setHovered] = React.useState(false)

  const hoverMode = active === "hover"
  const shown = hoverMode ? hovered : Boolean(active)

  React.useEffect(() => {
    const el = hostRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect
      setSize({ w: Math.round(r.width), h: Math.round(r.height) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const text = label ?? (size ? `${size.w} × ${size.h}` : "")

  return (
    <div
      ref={hostRef}
      className={`rg-selfr ${className}`.trim()}
      style={color ? ({ ["--selfr-accent" as string]: color } as React.CSSProperties) : undefined}
      data-active={shown ? "on" : undefined}
      onPointerEnter={hoverMode ? () => setHovered(true) : undefined}
      onPointerLeave={hoverMode ? () => setHovered(false) : undefined}
      onFocusCapture={hoverMode ? () => setHovered(true) : undefined}
      onBlurCapture={hoverMode ? () => setHovered(false) : undefined}
    >
      {children}

      <AnimatePresence initial={false}>
        {shown && (
          <motion.span
            className="rg-selfr__frame"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
            transition={reduce ? { duration: 0 } : POP}
          >
            {handles && (
              <>
                <span className="rg-selfr__handle" data-corner="top-left" />
                <span className="rg-selfr__handle" data-corner="top-right" />
                <span className="rg-selfr__handle" data-corner="bottom-left" />
                <span className="rg-selfr__handle" data-corner="bottom-right" />
              </>
            )}
            {!hideLabel && text && (
              <span className="rg-selfr__label" data-corner={labelCorner}>
                {text}
              </span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SelectionFrame
