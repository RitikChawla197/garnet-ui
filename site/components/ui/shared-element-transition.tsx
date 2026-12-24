"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import "./shared-element-transition.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface SharedCardSpec {
  label: string
  value: string
}

export interface SharedCardItem {
  id: string
  title: string
  subtitle: string
  tag?: string
  metric?: string
  details: string
  specs?: SharedCardSpec[]
}

export interface SharedElementTransitionProps {
  items: SharedCardItem[]
  columns?: 2 | 3
  defaultActiveId?: string | null
  /** Keep detail overlay contained inside card grid instead of fixed full-viewport. Default false. */
  contained?: boolean
  onSelect?: (id: string | null) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const MORPH_SPRING = { type: "spring", stiffness: 380, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Shared Element Transition — Morphs a compact summary card smoothly into a
 * focused full-viewport detail dialog using Motion's shared layoutId.
 */
export function SharedElementTransition({
  items,
  columns = 2,
  defaultActiveId = null,
  contained = false,
  onSelect,
  className = "",
}: SharedElementTransitionProps) {
  const reduced = Boolean(useReducedMotion())
  const instanceId = React.useId()
  const [activeId, setActiveId] = React.useState<string | null>(defaultActiveId)
  const [mounted, setMounted] = React.useState(false)
  const triggerRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const activeItem = React.useMemo(
    () => items.find((item) => item.id === activeId) ?? null,
    [items, activeId],
  )

  const select = React.useCallback(
    (nextId: string | null) => {
      const prevId = activeId
      setActiveId(nextId)
      onSelect?.(nextId)
      if (nextId === null && prevId) {
        requestAnimationFrame(() => triggerRefs.current[prevId]?.focus())
      }
    },
    [activeId, onSelect],
  )

  React.useEffect(() => {
    if (!activeItem || contained) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [activeItem, contained])

  React.useEffect(() => {
    if (!activeId) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        select(null)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [activeId, select])

  const layoutTransition = reduced ? INSTANT : MORPH_SPRING

  const overlay = (
    <AnimatePresence>
      {activeItem ? (
        <motion.div
          key={activeItem.id}
          className="rg-sxt__overlay"
          data-contained={contained ? "on" : undefined}
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0 }}
          transition={reduced ? INSTANT : { duration: 0.18 }}
          onClick={() => select(null)}
        >
          <motion.article
            role="dialog"
            aria-modal={!contained}
            aria-label={activeItem.title}
            layoutId={reduced ? undefined : `${instanceId}-card-${activeItem.id}`}
            transition={layoutTransition}
            className="rg-sxt__detail"
            data-contained={contained ? "on" : undefined}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rg-sxt__detail-head">
              <div className="rg-sxt__detail-badges">
                {activeItem.tag ? (
                  <motion.span
                    layoutId={reduced ? undefined : `${instanceId}-tag-${activeItem.id}`}
                    transition={layoutTransition}
                    className="rg-sxt__tag"
                  >
                    {activeItem.tag}
                  </motion.span>
                ) : null}
                {activeItem.metric ? (
                  <motion.span
                    layoutId={reduced ? undefined : `${instanceId}-metric-${activeItem.id}`}
                    transition={layoutTransition}
                    className="rg-sxt__metric"
                  >
                    {activeItem.metric}
                  </motion.span>
                ) : null}
              </div>
              <motion.button
                type="button"
                aria-label="Close detail view"
                className="rg-sxt__close"
                whileTap={reduced ? undefined : { scale: 0.92 }}
                transition={PRESS_SPRING}
                onClick={() => select(null)}
                autoFocus
              >
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 3l8 8M11 3l-8 8" />
                </svg>
              </motion.button>
            </div>

            <motion.h3
              layoutId={reduced ? undefined : `${instanceId}-title-${activeItem.id}`}
              transition={layoutTransition}
              className="rg-sxt__detail-title"
            >
              {activeItem.title}
            </motion.h3>

            <motion.p
              className="rg-sxt__detail-body"
              initial={reduced ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : { duration: 0.22, delay: 0.06 }}
            >
              {activeItem.details}
            </motion.p>

            {activeItem.specs?.length ? (
              <motion.dl
                className="rg-sxt__specs"
                initial={reduced ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={reduced ? INSTANT : { duration: 0.22, delay: 0.1 }}
              >
                {activeItem.specs.map((spec) => (
                  <div key={spec.label} className="rg-sxt__spec">
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </motion.dl>
            ) : null}
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )

  return (
    <LayoutGroup id={`rg-sxt-${instanceId}`}>
      <div className={`rg-sxt ${className}`.trim()} data-open={activeItem ? "on" : undefined}>
        <div
          className="rg-sxt__grid"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          aria-hidden={Boolean(activeItem)}
        >
          {items.map((item) => {
            const isSelected = activeId === item.id
            return (
              <motion.button
                key={item.id}
                ref={(el) => {
                  triggerRefs.current[item.id] = el
                }}
                type="button"
                layoutId={reduced ? undefined : `${instanceId}-card-${item.id}`}
                transition={layoutTransition}
                whileTap={reduced ? undefined : { scale: 0.97 }}
                className="rg-sxt__card"
                tabIndex={activeItem ? -1 : 0}
                onClick={() => select(item.id)}
                style={{ opacity: isSelected ? 0 : 1 }}
              >
                <div className="rg-sxt__card-top">
                  {item.tag ? (
                    <motion.span
                      layoutId={reduced ? undefined : `${instanceId}-tag-${item.id}`}
                      transition={layoutTransition}
                      className="rg-sxt__tag"
                    >
                      {item.tag}
                    </motion.span>
                  ) : null}
                  {item.metric ? (
                    <motion.span
                      layoutId={reduced ? undefined : `${instanceId}-metric-${item.id}`}
                      transition={layoutTransition}
                      className="rg-sxt__metric"
                    >
                      {item.metric}
                    </motion.span>
                  ) : null}
                </div>
                <motion.span
                  layoutId={reduced ? undefined : `${instanceId}-title-${item.id}`}
                  transition={layoutTransition}
                  className="rg-sxt__title"
                >
                  {item.title}
                </motion.span>
                <span className="rg-sxt__sub">{item.subtitle}</span>
              </motion.button>
            )
          })}
        </div>

        {contained ? overlay : mounted ? createPortal(overlay, document.body) : null}
      </div>
    </LayoutGroup>
  )
}

export default SharedElementTransition
