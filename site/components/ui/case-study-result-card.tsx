"use client"

import * as React from "react"
import "./case-study-result-card.css"
import { motion, useReducedMotion } from "motion/react"

export interface CaseStudyResultCardProps {
  client: string
  summary: string
  /** Sector or discipline chips shown beside the client name. */
  categories?: string[]
  /** The single number the case study is remembered for. */
  statValue: string
  statLabel: string
  /** What was actually shipped. */
  deliverables?: string[]
  href?: string
  /** Index within a list — drives the reveal stagger only. */
  index?: number
  className?: string
}

export function CaseStudyResultCard({
  client,
  summary,
  categories = [],
  statValue,
  statLabel,
  deliverables = [],
  href,
  index = 0,
  className = "",
}: CaseStudyResultCardProps) {
  const reduced = Boolean(useReducedMotion())
  const Tag = (href ? motion.a : motion.div) as typeof motion.div

  return (
    <Tag
      className={`rg-csr ${className}`.trim()}
      {...(href ? { href } : {})}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={
        reduced
          ? { duration: 0.2 }
          : { type: "spring", stiffness: 260, damping: 30, delay: Math.min(index, 4) * 0.07 }
      }
    >
      <div className="rg-csr__main">
        <div className="rg-csr__top">
          <span className="rg-csr__client">{client}</span>
          {categories.length > 0 && (
            <span className="rg-csr__cats">
              {categories.map((c) => (
                <span key={c} className="rg-csr__cat">
                  {c}
                </span>
              ))}
            </span>
          )}
        </div>

        <p className="rg-csr__summary">{summary}</p>

        {deliverables.length > 0 && (
          <ul className="rg-csr__deliverables">
            {deliverables.map((d) => (
              <li key={d} className="rg-csr__deliverable">
                {d}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* The result, given its own column so it reads as the headline. */}
      <div className="rg-csr__result">
        <span className="rg-csr__stat">{statValue}</span>
        <span className="rg-csr__stat-label">{statLabel}</span>
        {href && (
          <span className="rg-csr__go" aria-hidden>
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none">
              <path
                d="M4 12L12 4M12 4H6M12 4v6"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
      </div>
    </Tag>
  )
}

export default CaseStudyResultCard
