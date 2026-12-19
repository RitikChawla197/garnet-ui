"use client"

import * as React from "react"
import "./project-index-table.css"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react"

export interface ProjectIndexRow {
  id: string
  project: string
  /** Secondary columns, e.g. service, duration, year. Keep them short. */
  meta: string[]
  href?: string
  /** Shown as a preview panel that follows the pointer on hover. */
  preview?: React.ReactNode
}

export interface ProjectIndexTableProps {
  rows: ProjectIndexRow[]
  /** Column headings. The first labels the project column. */
  headings?: string[]
  /** Show the pointer-following preview panel. Defaults to true. */
  preview?: boolean
  className?: string
}

export function ProjectIndexTable({
  rows,
  headings = ["Project", "Service", "Duration", "Year"],
  preview = true,
  className = "",
}: ProjectIndexTableProps) {
  const reduced = Boolean(useReducedMotion())
  const [hovered, setHovered] = React.useState<string | null>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  // Springs so the panel trails the cursor rather than snapping to it.
  const sx = useSpring(x, { stiffness: 420, damping: 38, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 420, damping: 38, mass: 0.4 })

  const track = (e: React.MouseEvent) => {
    const box = wrapRef.current?.getBoundingClientRect()
    if (!box) return
    x.set(e.clientX - box.left)
    y.set(e.clientY - box.top)
  }

  const active = preview && !reduced ? rows.find((r) => r.id === hovered && r.preview) : undefined

  return (
    <div
      ref={wrapRef}
      className={`rg-pix ${className}`.trim()}
      onMouseMove={preview && !reduced ? track : undefined}
      onMouseLeave={() => setHovered(null)}
    >
      <div className="rg-pix__head" aria-hidden>
        {headings.map((h, i) => (
          <span key={h} className="rg-pix__th" data-col={i === 0 ? "name" : undefined}>
            {h}
          </span>
        ))}
      </div>

      <ul className="rg-pix__rows">
        {rows.map((r) => {
          const Tag = (r.href ? "a" : "div") as "a"
          return (
            <li key={r.id}>
              <Tag
                {...(r.href ? { href: r.href } : {})}
                className="rg-pix__row"
                data-on={hovered === r.id ? "true" : undefined}
                onMouseEnter={() => setHovered(r.id)}
                onFocus={() => setHovered(r.id)}
                onBlur={() => setHovered(null)}
              >
                <span className="rg-pix__name">{r.project}</span>
                {r.meta.map((m, i) => (
                  <span key={i} className="rg-pix__meta">
                    {m}
                  </span>
                ))}
              </Tag>
            </li>
          )
        })}
      </ul>

      {/* One panel reused across rows — mounting a panel per row would mean
          a fresh spring on every hover, which reads as a jump. */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="preview"
            className="rg-pix__preview"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {active.preview}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ProjectIndexTable
