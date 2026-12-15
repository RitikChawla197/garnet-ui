"use client"

import * as React from "react"
import "./sidebar-toggle.css"
import { motion, useReducedMotion } from "motion/react"

export interface SidebarToggleProps {
  /** Controlled open state. */
  open?: boolean
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Accessible button label. Defaults to "Toggle sidebar". */
  label?: string
  size?: "sm" | "md" | "lg"
  className?: string
}

const PANE_SPRING = { type: "spring" as const, stiffness: 380, damping: 28 }
const PRESS_SPRING = { type: "spring" as const, stiffness: 520, damping: 24, mass: 0.5 }

export function SidebarToggle({
  open,
  defaultOpen = true,
  onOpenChange,
  label = "Toggle sidebar",
  size = "md",
  className = "",
}: SidebarToggleProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const reduce = useReducedMotion()
  const rawId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const clipId = `rg-sbt-clip-${rawId}`

  const isOpen = open !== undefined ? open : internal

  const toggle = () => {
    const next = !isOpen
    if (open === undefined) setInternal(next)
    onOpenChange?.(next)
  }

  return (
    <motion.button
      type="button"
      className={`rg-sbt rg-sbt--${size} ${className}`}
      aria-label={label}
      aria-pressed={isOpen}
      data-open={isOpen ? "on" : undefined}
      onClick={toggle}
      whileTap={reduce ? undefined : { scale: 0.93 }}
      transition={PRESS_SPRING}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="rg-sbt__svg"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="3" y="4" width="18" height="16" rx="3" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <motion.rect
            x="3"
            y="4"
            width="6.5"
            height="16"
            fill="currentColor"
            stroke="none"
            className="rg-sbt__pane"
            initial={false}
            animate={{ scaleX: isOpen ? 1 : 0, opacity: isOpen ? 0.28 : 0 }}
            transition={reduce ? { duration: 0 } : PANE_SPRING}
            style={{ originX: 0 }}
          />
        </g>

        <rect x="3" y="4" width="18" height="16" rx="3" />

        <motion.line
          x1="9.5"
          y1="4"
          x2="9.5"
          y2="20"
          initial={false}
          animate={{ x: isOpen ? 0 : -2 }}
          transition={reduce ? { duration: 0 } : PANE_SPRING}
        />

        <path
          d={isOpen ? "M16 9.5 13.4 12l2.6 2.5" : "M13.4 9.5 16 12l-2.6 2.5"}
          className="rg-sbt__cue"
        />
      </svg>
    </motion.button>
  )
}

export default SidebarToggle
