"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"

export interface PagerEntry {
  slug: string
  title: string
  category: string
}

export interface DocPagerProps {
  prev?: PagerEntry
  next?: PagerEntry
}

const SPRING = { type: "spring" as const, stiffness: 540, damping: 32, mass: 0.7 }
const REVEAL_EASE = [0.22, 1, 0.36, 1] as const

function PagerCard({
  entry,
  direction,
  delay = 0,
}: {
  entry: PagerEntry
  direction: "prev" | "next"
  delay?: number
}) {
  const reduce = useReducedMotion()
  const [hovered, setHovered] = React.useState(false)
  const isNext = direction === "next"
  const shift = isNext ? 3 : -3

  return (
    <motion.div
      className="doc__pager-item"
      data-dir={direction}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduce ? { duration: 0 } : { duration: 0.22, ease: REVEAL_EASE, delay }}
    >
      <motion.div
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={reduce ? undefined : { scale: 0.985 }}
        transition={SPRING}
      >
        <Link
          href={`/components/${entry.slug}`}
          className={`doc__pagerlink ${isNext ? "doc__pagerlink--next" : ""}`}
          data-hovered={hovered ? "true" : undefined}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
        >
          <span className="doc__pager-ico" aria-hidden="true">
            <motion.svg
              viewBox="0 0 16 16"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={hovered && !reduce ? { x: shift } : { x: 0 }}
              transition={SPRING}
            >
              <motion.path
                d={isNext ? "M3.5 8h8.5" : "M12.5 8H4"}
                initial={false}
                animate={hovered && !reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0.45, opacity: 0.7 }}
                transition={reduce ? { duration: 0 } : { duration: 0.14, ease: REVEAL_EASE }}
              />
              <path d={isNext ? "M8.5 4.2 12.3 8 8.5 11.8" : "M7.5 4.2 3.7 8 7.5 11.8"} />
            </motion.svg>
          </span>

          <span className="doc__pager-copy">
            <span className="doc__pager-dir">{isNext ? "Next" : "Previous"}</span>
            <strong className="doc__pager-title">{entry.title}</strong>
          </span>
        </Link>
      </motion.div>
    </motion.div>
  )
}

export function DocPager({ prev, next }: DocPagerProps) {
  if (!prev && !next) return null

  return (
    <nav className="doc__pager" aria-label="Component pagination">
      {prev ? <PagerCard entry={prev} direction="prev" delay={0} /> : <span className="doc__pager-spacer" />}
      {next ? <PagerCard entry={next} direction="next" delay={0.04} /> : <span className="doc__pager-spacer" />}
    </nav>
  )
}
