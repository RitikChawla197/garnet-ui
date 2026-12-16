"use client"

import * as React from "react"
import "./skeleton-to-content-morph.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface MorphMetric {
  label: string
  value: string
}

export interface SkeletonToContentMorphProps {
  loading: boolean
  title: string
  subtitle: string
  tag?: string
  metrics?: MorphMetric[]
  className?: string
}

const INSTANT = { duration: 0 } as const
const MORPH_SPRING = { type: "spring", stiffness: 360, damping: 30, mass: 0.7 } as const

/**
 * Skeleton to Content Morph — Morphs placeholder bones smoothly into loaded
 * content via shared layout bounds and optical blur-to-focus reveal.
 */
export function SkeletonToContentMorph({
  loading,
  title,
  subtitle,
  tag,
  metrics = [],
  className = "",
}: SkeletonToContentMorphProps) {
  const reduced = Boolean(useReducedMotion())
  const id = React.useId()
  const t = reduced ? INSTANT : MORPH_SPRING

  return (
    <LayoutGroup id={`rg-scm-${id}`}>
      <motion.div
        layout={!reduced}
        transition={t}
        className={`rg-scm ${className}`.trim()}
        aria-busy={loading}
        data-loading={loading ? "on" : undefined}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {loading ? (
            <motion.div
              key="skeleton"
              className="rg-scm__body"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : { duration: 0.18 }}
            >
              <div className="rg-scm__top">
                <motion.span
                  layoutId={reduced ? undefined : `${id}-avatar`}
                  className="rg-scm__bone rg-scm__bone--avatar"
                />
                <div className="rg-scm__lines">
                  <motion.span
                    layoutId={reduced ? undefined : `${id}-title`}
                    className="rg-scm__bone rg-scm__bone--title"
                  />
                  <motion.span
                    layoutId={reduced ? undefined : `${id}-sub`}
                    className="rg-scm__bone rg-scm__bone--sub"
                  />
                </div>
                {tag ? (
                  <motion.span
                    layoutId={reduced ? undefined : `${id}-tag`}
                    className="rg-scm__bone rg-scm__bone--tag"
                  />
                ) : null}
              </div>

              {metrics.length ? (
                <div className="rg-scm__metrics">
                  {metrics.map((m, i) => (
                    <motion.div
                      key={m.label}
                      layoutId={reduced ? undefined : `${id}-m-${i}`}
                      className="rg-scm__bone rg-scm__bone--tile"
                    />
                  ))}
                </div>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              key="content"
              className="rg-scm__body"
              initial={reduced ? false : { opacity: 0, filter: "blur(5px)", y: 4 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
              transition={t}
            >
              <div className="rg-scm__top">
                <motion.span
                  layoutId={reduced ? undefined : `${id}-avatar`}
                  transition={t}
                  className="rg-scm__badge-ico"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 2.2 13 5v6l-5 2.8L3 11V5l5-2.8Z" />
                    <path d="M8 8v5.8M13 5 8 8 3 5" />
                  </svg>
                </motion.span>
                <div className="rg-scm__lines">
                  <motion.h3
                    layoutId={reduced ? undefined : `${id}-title`}
                    transition={t}
                    className="rg-scm__title"
                  >
                    {title}
                  </motion.h3>
                  <motion.p
                    layoutId={reduced ? undefined : `${id}-sub`}
                    transition={t}
                    className="rg-scm__sub"
                  >
                    {subtitle}
                  </motion.p>
                </div>
                {tag ? (
                  <motion.span
                    layoutId={reduced ? undefined : `${id}-tag`}
                    transition={t}
                    className="rg-scm__tag"
                  >
                    {tag}
                  </motion.span>
                ) : null}
              </div>

              {metrics.length ? (
                <div className="rg-scm__metrics">
                  {metrics.map((m, i) => (
                    <motion.div
                      key={m.label}
                      layoutId={reduced ? undefined : `${id}-m-${i}`}
                      transition={t}
                      className="rg-scm__tile"
                    >
                      <span className="rg-scm__m-lbl">{m.label}</span>
                      <span className="rg-scm__m-val">{m.value}</span>
                    </motion.div>
                  ))}
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  )
}

export default SkeletonToContentMorph
