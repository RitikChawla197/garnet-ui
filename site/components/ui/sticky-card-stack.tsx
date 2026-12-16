"use client"

import * as React from "react"
import "./sticky-card-stack.css"
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"

export interface StickyStackItem {
  id: string
  eyebrow?: string
  title: string
  description: string
  metric?: string
  tag?: string
}

export interface StickyCardStackProps {
  items: StickyStackItem[]
  /** Optional scroll viewport height (e.g. 232). Omit to bind to page scroll. */
  height?: number
  /** Scale reduction applied per deeper card in the stack. Defaults to 0.045. */
  scaleStep?: number
  /** Top sticky offset increment per card in pixels. Defaults to 10. */
  topOffset?: number
  className?: string
}

const PROGRESS_SPRING = { stiffness: 300, damping: 30, mass: 0.4 } as const

interface StackCardProps {
  item: StickyStackItem
  index: number
  total: number
  scrollYProgress: MotionValue<number>
  scaleStep: number
  topOffset: number
  reduced: boolean
}

function StackCard({
  item,
  index,
  total,
  scrollYProgress,
  scaleStep,
  topOffset,
  reduced,
}: StackCardProps) {
  const start = total > 1 ? index / total : 0
  const targetScale = 1 - Math.max(0, total - 1 - index) * scaleStep
  const scale = useTransform(scrollYProgress, [start, 1], [1, targetScale])
  const opacity = useTransform(
    scrollYProgress,
    [start, Math.min(1, start + 0.55)],
    [1, index === total - 1 ? 1 : 0.84],
  )
  const smoothScale = useSpring(scale, PROGRESS_SPRING)

  return (
    <div
      className="rg-scs__slot"
      style={{ top: 10 + index * topOffset, zIndex: index + 1 }}
    >
      <motion.article
        className="rg-scs__card"
        style={reduced ? undefined : { scale: smoothScale, opacity, transformOrigin: "top center" }}
      >
        <div className="rg-scs__head">
          <div className="rg-scs__meta">
            <span className="rg-scs__idx">{String(index + 1).padStart(2, "0")}</span>
            {item.eyebrow ? <span className="rg-scs__eyebrow">{item.eyebrow}</span> : null}
          </div>
          {item.tag ? <span className="rg-scs__tag">{item.tag}</span> : null}
        </div>
        <h3 className="rg-scs__title">{item.title}</h3>
        <p className="rg-scs__desc">{item.description}</p>
        {item.metric ? (
          <div className="rg-scs__foot">
            <span className="rg-scs__metric">{item.metric}</span>
          </div>
        ) : null}
      </motion.article>
    </div>
  )
}

/**
 * Sticky Card Stack — Cards pin sequentially as the user scrolls and subtly
 * scale down as later cards glide over them.
 */
export function StickyCardStack({
  items,
  height,
  scaleStep = 0.045,
  topOffset = 10,
  className = "",
}: StickyCardStackProps) {
  const reduced = Boolean(useReducedMotion())
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const targetRef = React.useRef<HTMLDivElement | null>(null)

  const { scrollYProgress } = useScroll(
    height !== undefined
      ? { container: containerRef }
      : { target: targetRef, offset: ["start start", "end end"] },
  )
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING)

  const list = (
    <div className="rg-scs__track" style={{ paddingBottom: Math.max(24, items.length * 18) }}>
      {items.map((item, i) => (
        <StackCard
          key={item.id}
          item={item}
          index={i}
          total={items.length}
          scrollYProgress={scrollYProgress}
          scaleStep={scaleStep}
          topOffset={topOffset}
          reduced={reduced}
        />
      ))}
    </div>
  )

  return (
    <div ref={targetRef} className={`rg-scs ${className}`}>
      <div className="rg-scs__bar" aria-hidden="true">
        <motion.span
          className="rg-scs__bar-fill"
          style={reduced ? undefined : { scaleX: smoothProgress }}
        />
      </div>

      {height !== undefined ? (
        <div
          ref={containerRef}
          className="rg-scs__viewport"
          style={{ height }}
          tabIndex={0}
          aria-label="Scrollable sticky card stack"
        >
          {list}
        </div>
      ) : (
        list
      )}
    </div>
  )
}

export default StickyCardStack
