"use client"

import * as React from "react"
import { MotionConfig, motion, useReducedMotion } from "motion/react"

const EASE = [0.22, 1, 0.36, 1] as const

/** One place to honour prefers-reduced-motion for every animation on the site. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

/** Staggered entrance for a group — used on the hero. */
export function Stagger({
  children,
  delay = 0,
  gap = 0.055,
  className,
}: {
  children: React.ReactNode
  delay?: number
  gap?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
    >
      {children}
    </motion.div>
  )
}

export function Item({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      style={{ willChange: "transform, opacity" }}
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  )
}

/** Rises into place the first time it scrolls into view, then stays put. */
export function Reveal({
  children,
  delay = 0,
  y = 14,
  className,
}: {
  children: React.ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      style={{ willChange: "transform, opacity" }}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={reduce ? { duration: 0 } : { duration: 0.44, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Fades the doc body in whenever the route changes. */
export function RouteFade({ children, routeKey }: { children: React.ReactNode; routeKey: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      key={routeKey}
      style={{ willChange: "transform, opacity" }}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.24, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}
