"use client"

import * as React from "react"
import "./testimonial-wall.css"
import { motion, useReducedMotion } from "motion/react"

export interface TestimonialItem {
  id: string
  quote: string
  author: string
  role: string
  source?: string
  avatar?: string
  verified?: boolean
}

export type TestimonialWallVariant = "marquee" | "grid"
export type TestimonialWallDirection = "horizontal" | "vertical"

export interface TestimonialWallProps {
  items: TestimonialItem[]
  /** Layout mode: smooth infinite marquee rows or responsive masonry grid. */
  variant?: TestimonialWallVariant
  /** Marquee scroll orientation when variant="marquee". Vertical renders 2 opposing up/down lanes. */
  direction?: TestimonialWallDirection
  /** Viewport height in pixels (or CSS length) when direction="vertical". Defaults to 280. */
  height?: number | string
  /** Desktop column count when variant="grid". Defaults to 3. */
  columns?: 2 | 3
  /** Number of scrolling lanes when variant="marquee" horizontal. Vertical defaults to 2 parallel lanes. */
  rows?: 1 | 2
  /** Duration in seconds for one marquee pass. Defaults to 28. */
  speed?: number
  /** Pause marquee tracks on hover or keyboard focus. Defaults to true. */
  pauseOnHover?: boolean
  /** Optional selection callback; turns cards into tactile interactive buttons. */
  onSelect?: (item: TestimonialItem) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const ENTER = { type: "spring" as const, stiffness: 320, damping: 24 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 22, mass: 0.5 }

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function VerifiedBadge() {
  return (
    <svg className="rg-tw__badge" viewBox="0 0 16 16" width="13" height="13" fill="none" aria-label="Verified">
      <circle cx="8" cy="8" r="7" fill="currentColor" fillOpacity="0.16" />
      <path
        d="M5.2 8.2 L7.1 10.1 L11.1 6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface CardProps {
  item: TestimonialItem
  index: number
  isGrid: boolean
  reduce: boolean | null
  onSelect?: (item: TestimonialItem) => void
}

function QuoteCard({ item, index, isGrid, reduce, onSelect }: CardProps) {
  const interactive = typeof onSelect === "function"
  const body = (
    <>
      <div className="rg-tw__head">
        <div className="rg-tw__author-wrap">
          {item.avatar ? (
            <img className="rg-tw__avatar" src={item.avatar} alt="" width={28} height={28} />
          ) : (
            <span className="rg-tw__initials" aria-hidden="true">
              {initialsOf(item.author)}
            </span>
          )}
          <div className="rg-tw__meta">
            <span className="rg-tw__author">
              <span>{item.author}</span>
              {item.verified && <VerifiedBadge />}
            </span>
            <span className="rg-tw__role">{item.role}</span>
          </div>
        </div>
        {item.source && <span className="rg-tw__source">{item.source}</span>}
      </div>
      <blockquote className="rg-tw__quote">“{item.quote}”</blockquote>
    </>
  )

  if (interactive) {
    return (
      <motion.button
        type="button"
        className="rg-tw__card rg-tw__card--interactive"
        onClick={() => onSelect(item)}
        initial={isGrid && !reduce ? { opacity: 0, y: 12, filter: "blur(4px)" } : false}
        whileInView={isGrid ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
        viewport={isGrid ? { once: true, amount: 0.1 } : undefined}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        transition={
          reduce
            ? INSTANT
            : isGrid
              ? { ...ENTER, delay: Math.min(index * 0.04, 0.16) }
              : PRESS
        }
      >
        {body}
      </motion.button>
    )
  }

  return (
    <motion.article
      className="rg-tw__card"
      initial={isGrid && !reduce ? { opacity: 0, y: 12, filter: "blur(4px)" } : false}
      whileInView={isGrid ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
      viewport={isGrid ? { once: true, amount: 0.1 } : undefined}
      transition={reduce ? INSTANT : { ...ENTER, delay: Math.min(index * 0.04, 0.16) }}
    >
      {body}
    </motion.article>
  )
}

export function TestimonialWall({
  items,
  variant = "marquee",
  direction = "horizontal",
  height = 280,
  columns = 3,
  rows = 1,
  speed = 28,
  pauseOnHover = true,
  onSelect,
  className = "",
}: TestimonialWallProps) {
  const reduce = useReducedMotion()

  if (variant === "grid") {
    return (
      <div className={`rg-tw rg-tw--grid ${className}`} data-cols={columns}>
        {items.map((item, i) => (
          <QuoteCard key={item.id} item={item} index={i} isGrid reduce={reduce} onSelect={onSelect} />
        ))}
      </div>
    )
  }

  const isVertical = direction === "vertical"
  const splitLanes = (rows === 2 || isVertical) && items.length >= 2
  const splitAt = splitLanes ? Math.ceil(items.length / 2) : items.length
  const lanes = splitLanes ? [items.slice(0, splitAt), items.slice(splitAt)] : [items]
  const resolvedHeight = typeof height === "number" ? `${height}px` : height

  return (
    <div
      className={`rg-tw rg-tw--marquee ${isVertical ? "rg-tw--vertical" : ""} ${className}`}
      data-direction={direction}
      data-pause={pauseOnHover ? "on" : undefined}
      data-reduced={reduce ? "on" : undefined}
      style={{
        ["--tw-dur" as string]: `${Math.max(8, speed)}s`,
        ...(isVertical ? { ["--tw-vh" as string]: resolvedHeight } : {}),
      }}
    >
      {lanes.map((laneItems, laneIdx) => (
        <div key={laneIdx} className="rg-tw__lane" data-reverse={laneIdx % 2 === 1 ? "on" : undefined}>
          <div className="rg-tw__track">
            <div className="rg-tw__group">
              {laneItems.map((item, i) => (
                <QuoteCard key={`${laneIdx}-a-${item.id}`} item={item} index={i} isGrid={false} reduce={reduce} onSelect={onSelect} />
              ))}
            </div>
            <div className="rg-tw__group" aria-hidden="true">
              {laneItems.map((item, i) => (
                <QuoteCard key={`${laneIdx}-b-${item.id}`} item={item} index={i} isGrid={false} reduce={reduce} onSelect={onSelect} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TestimonialWall
