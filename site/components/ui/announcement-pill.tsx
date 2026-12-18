"use client"

import * as React from "react"
import "./announcement-pill.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface AnnouncementPillProps {
  badge?: string
  label: string
  href?: string
  onClick?: () => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * Announcement Pill — Specular hairline release badge with an accent live pill,
 * subtle hover sheen, and sliding arrow indicator.
 */
export function AnnouncementPill({
  badge = "New",
  label,
  href,
  onClick,
  className = "",
}: AnnouncementPillProps) {
  const reduced = Boolean(useReducedMotion())
  const [hovered, setHovered] = React.useState(false)

  const content = (
    <>
      <span className="rg-apb__shine" aria-hidden="true" />
      <span className="rg-apb__badge">
        <span className="rg-apb__dot" aria-hidden="true" />
        {badge}
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={label}
          className="rg-apb__label"
          initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(3px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(3px)" }}
          transition={reduced ? INSTANT : SWAP_SPRING}
        >
          {label}
        </motion.span>
      </AnimatePresence>
      <motion.svg
        className="rg-apb__arrow"
        width="13"
        height="13"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        animate={reduced ? undefined : { x: hovered ? 2.5 : 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <path
          d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    </>
  )

  if (href) {
    return (
      <motion.a
        href={href}
        className={`rg-apb ${className}`.trim()}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onClick}
        whileHover={reduced ? undefined : { y: -1 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={reduced ? INSTANT : PRESS_SPRING}
      >
        {content}
      </motion.a>
    )
  }

  return (
    <motion.button
      type="button"
      className={`rg-apb ${className}`.trim()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      whileHover={reduced ? undefined : { y: -1 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={reduced ? INSTANT : PRESS_SPRING}
    >
      {content}
    </motion.button>
  )
}

export default AnnouncementPill
