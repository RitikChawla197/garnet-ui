"use client"

import * as React from "react"
import "./bento-grid.css"
import { motion, useReducedMotion } from "motion/react"

export interface BentoGridProps {
  children: React.ReactNode
  /** Desktop grid column count. Defaults to 3. */
  columns?: 2 | 3
  className?: string
}

export interface BentoCardProps {
  title: string
  description?: string
  eyebrow?: string
  /** Span horizontally on desktop screens. Defaults to 1. */
  colSpan?: 1 | 2
  /** Span vertically on desktop screens. Defaults to 1. */
  rowSpan?: 1 | 2
  /** Optional navigation URL turning the tile into an interactive link. */
  href?: string
  /** Accent gradient spotlight style (mirrors Garnet's home CTA card). */
  highlight?: boolean
  /** Optional preview or visual stage rendered inside the tile. */
  children?: React.ReactNode
  /** Reveal index for smooth staggered entrance. */
  index?: number
  onClick?: () => void
  className?: string
}

const BENTO_SPRING = { type: "spring" as const, stiffness: 300, damping: 24 }

export function BentoGrid({ children, columns = 3, className = "" }: BentoGridProps) {
  return (
    <div
      className={`rg-bento ${className}`}
      data-cols={columns}
    >
      {children}
    </div>
  )
}

export function BentoCard({
  title,
  description,
  eyebrow,
  colSpan = 1,
  rowSpan = 1,
  href,
  highlight = false,
  children,
  index = 0,
  onClick,
  className = "",
}: BentoCardProps) {
  const reduce = useReducedMotion()

  const inner = (
    <>
      {children ? (
        <div className="rg-bento__stage">{children}</div>
      ) : null}

      <div className="rg-bento__foot">
        <div className="rg-bento__text">
          {eyebrow && <span className="rg-bento__eyebrow">{eyebrow}</span>}
          <h3 className="rg-bento__title">{title}</h3>
          {description && <p className="rg-bento__desc">{description}</p>}
        </div>

        {(href || onClick) && (
          <span className="rg-bento__arrow" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
            </svg>
          </span>
        )}
      </div>
    </>
  )

  const sharedClass = `rg-bento__card ${highlight ? "rg-bento__card--accent" : ""} ${className}`

  return (
    <motion.div
      className={`rg-bento__cell rg-bento__c-${colSpan} rg-bento__r-${rowSpan}`}
      initial={reduce ? false : { opacity: 0, y: 12, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.08 }}
      transition={reduce ? { duration: 0 } : { ...BENTO_SPRING, delay: Math.min(index * 0.05, 0.2) }}
    >
      {href ? (
        <a href={href} className={sharedClass} onClick={onClick}>
          {inner}
        </a>
      ) : onClick ? (
        <button type="button" className={sharedClass} onClick={onClick}>
          {inner}
        </button>
      ) : (
        <article className={sharedClass}>{inner}</article>
      )}
    </motion.div>
  )
}

export default BentoGrid
