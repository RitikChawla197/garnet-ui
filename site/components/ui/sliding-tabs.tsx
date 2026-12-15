"use client"

import * as React from "react"
import "./sliding-tabs.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SlidingTabItem {
  id: string
  label: React.ReactNode
}

export interface SlidingTabsProps {
  tabs: SlidingTabItem[]
  /** Controlled active tab id. */
  value?: string
  /** Initial active tab id when uncontrolled. */
  defaultValue?: string
  onChange?: (id: string) => void
  /** Unique Framer Motion layoutId namespace when rendering multiple groups. */
  layoutId?: string
  className?: string
}

const ACTIVE_SPRING = { type: "spring" as const, stiffness: 360, damping: 32, mass: 0.85 }

export function SlidingTabs({
  tabs,
  value,
  defaultValue,
  onChange,
  layoutId = "rg-sliding-tabs",
  className = "",
}: SlidingTabsProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? tabs[0]?.id ?? "")
  const [hovered, setHovered] = React.useState<string | null>(null)
  const btnRefs = React.useRef<Array<HTMLButtonElement | null>>([])
  const reduce = useReducedMotion()

  const active = value !== undefined ? value : internal

  const select = (id: string) => {
    if (value === undefined) setInternal(id)
    onChange?.(id)
  }

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (tabs.length === 0) return
    let next = -1
    if (e.key === "ArrowRight") next = (idx + 1) % tabs.length
    else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = tabs.length - 1
    if (next === -1) return
    e.preventDefault()
    select(tabs[next].id)
    btnRefs.current[next]?.focus()
  }

  return (
    <div
      className={`rg-tabs ${className}`}
      role="tablist"
      aria-label="Tabs"
      onMouseLeave={() => setHovered(null)}
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === active
        const isHovered = tab.id === hovered && !isActive

        return (
          <motion.button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[idx] = el
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            className="rg-tabs__tab"
            data-active={isActive ? "on" : undefined}
            onClick={() => {
              select(tab.id)
              setHovered(null)
            }}
            onMouseEnter={() => setHovered(tab.id)}
            onTouchStart={() => setHovered(null)}
            onKeyDown={(e) => onKeyDown(e, idx)}
            whileTap={reduce ? undefined : { scale: 0.95 }}
          >
            {isActive && (
              <motion.span
                layoutId={`${layoutId}-active`}
                className="rg-tabs__active"
                transition={reduce ? { duration: 0 } : ACTIVE_SPRING}
                aria-hidden="true"
              />
            )}
            <AnimatePresence>
              {isHovered && (
                <motion.span
                  layoutId={`${layoutId}-hover`}
                  className="rg-tabs__hover"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.14 }}
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>
            <span className="rg-tabs__label">{tab.label}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

export default SlidingTabs
