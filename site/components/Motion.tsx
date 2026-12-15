"use client"

import * as React from "react"
import { MotionConfig, motion, useReducedMotion } from "motion/react"

const EASE = [0.22, 1, 0.36, 1] as const
const HERO_SPRING = { type: "spring" as const, stiffness: 300, damping: 22 }

/** One place to honour prefers-reduced-motion for every animation on the site. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

/** Staggered blur-to-focus entrance for a group — matching Rare UI HeroIntro cadence. */
export function Stagger({
  children,
  delay = 0,
  gap = 0.085,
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
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      style={{ willChange: "transform, opacity, filter" }}
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 18, filter: "blur(4px)" },
        show: reduce
          ? { opacity: 1, transition: { duration: 0 } }
          : { opacity: 1, y: 0, filter: "blur(0px)", transition: HERO_SPRING },
      }}
    >
      {children}
    </motion.div>
  )
}

/** Rises + unblurs into place the first time it scrolls into view, then stays put. */
export function Reveal({
  children,
  delay = 0,
  y = 16,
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
      style={{ willChange: "transform, opacity, filter" }}
      initial={reduce ? false : { opacity: 0, y, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.08 }}
      transition={reduce ? { duration: 0 } : { ...HERO_SPRING, delay }}
    >
      {children}
    </motion.div>
  )
}

/** Fades + unblurs the doc body in whenever the route changes. */
export function RouteFade({ children, routeKey }: { children: React.ReactNode; routeKey: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      key={routeKey}
      style={{ willChange: "transform, opacity, filter" }}
      initial={reduce ? false : { opacity: 0, y: 8, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={reduce ? { duration: 0 } : { duration: 0.26, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}
