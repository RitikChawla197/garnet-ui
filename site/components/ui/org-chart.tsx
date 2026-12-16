"use client"

import * as React from "react"
import "./org-chart.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface OrgNode {
  id: string
  name: string
  role: string
  children?: OrgNode[]
}

export interface OrgChartProps {
  root: OrgNode
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.3, bounce: 0.12 }

export function OrgChart({ root, className = "" }: OrgChartProps) {
  const reduce = useReducedMotion()
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({})
  const [selectedId, setSelectedId] = React.useState(root.id)
  const [exported, setExported] = React.useState(false)

  const toggle = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleExport = () => {
    const json = JSON.stringify(root, null, 2)
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(json).catch(() => {})
    }
    setExported(true)
    window.setTimeout(() => setExported(false), 1400)
  }

  const rootOpen = !collapsed[root.id]
  const children = root.children ?? []

  return (
    <div className={`rg-org ${className}`}>
      <div className="rg-org__bar">
        <span className="rg-org__title">Team Directory</span>
        <button type="button" className="rg-org__export" onClick={handleExport}>
          {exported ? "Copied JSON" : "Export JSON"}
        </button>
      </div>

      <div className="rg-org__canvas">
        <div className="rg-org__root-wrap">
          <button
            type="button"
            className="rg-org__card"
            data-active={selectedId === root.id ? "on" : undefined}
            onClick={() => setSelectedId(root.id)}
          >
            <span className="rg-org__name">{root.name}</span>
            <span className="rg-org__role">{root.role}</span>
            {children.length > 0 && (
              <span
                role="button"
                tabIndex={0}
                className="rg-org__toggle"
                aria-label={rootOpen ? "Collapse team" : "Expand team"}
                onClick={(e) => {
                  e.stopPropagation()
                  toggle(root.id)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    e.stopPropagation()
                    toggle(root.id)
                  }
                }}
              >
                {rootOpen ? "−" : `+${children.length}`}
              </span>
            )}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {rootOpen && children.length > 0 && (
            <motion.div
              key="branches"
              className="rg-org__children-wrap"
              initial={reduce ? false : { opacity: 0, height: 0, filter: "blur(3px)" }}
              animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
              exit={{ opacity: 0, height: 0 }}
              transition={reduce ? INSTANT : SWAP}
            >
              <div className="rg-org__stem" aria-hidden="true" />
              <div className="rg-org__grid" style={{ gridTemplateColumns: `repeat(${children.length}, minmax(0, 1fr))` }}>
                {children.map((child) => {
                  const subCount = child.children?.length ?? 0
                  const childOpen = !collapsed[child.id]
                  return (
                    <div key={child.id} className="rg-org__branch">
                      <button
                        type="button"
                        className="rg-org__card"
                        data-active={selectedId === child.id ? "on" : undefined}
                        onClick={() => setSelectedId(child.id)}
                      >
                        <span className="rg-org__name">{child.name}</span>
                        <span className="rg-org__role">{child.role}</span>
                        {subCount > 0 && (
                          <span
                            role="button"
                            tabIndex={0}
                            className="rg-org__toggle"
                            aria-label={childOpen ? "Collapse subteam" : "Expand subteam"}
                            onClick={(e) => {
                              e.stopPropagation()
                              toggle(child.id)
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault()
                                e.stopPropagation()
                                toggle(child.id)
                              }
                            }}
                          >
                            {childOpen ? "−" : `+${subCount}`}
                          </span>
                        )}
                      </button>

                      {childOpen && child.children && child.children.length > 0 && (
                        <div className="rg-org__leaf-list">
                          {child.children.map((leaf) => (
                            <button
                              key={leaf.id}
                              type="button"
                              className="rg-org__leaf"
                              data-active={selectedId === leaf.id ? "on" : undefined}
                              onClick={() => setSelectedId(leaf.id)}
                            >
                              <span className="rg-org__name">{leaf.name}</span>
                              <span className="rg-org__role">{leaf.role}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
