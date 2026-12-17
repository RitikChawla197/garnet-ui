"use client"

import * as React from "react"
import "./drag-select-box.css"

export interface SelectItem {
  id: string
  label: string
}

export interface DragSelectBoxProps {
  items?: SelectItem[]
  className?: string
}

const DEFAULT_ITEMS: SelectItem[] = [
  { id: "i1", label: "button.tsx" },
  { id: "i2", label: "dock.tsx" },
  { id: "i3", label: "globe.tsx" },
  { id: "i4", label: "tokens.css" },
  { id: "i5", label: "motion.ts" },
  { id: "i6", label: "schema.json" },
]

/**
 * Drag-to-Select Box — Rubber-band marquee selection across a grid of items
 * supporting live intersection tests and Shift additive modifier keys.
 */
export function DragSelectBox({
  items = DEFAULT_ITEMS,
  className = "",
}: DragSelectBoxProps) {
  const areaRef = React.useRef<HTMLDivElement>(null)
  const itemRefs = React.useRef<Record<string, HTMLDivElement | null>>({})
  const [selected, setSelected] = React.useState<string[]>(["i2", "i5"])
  const [marquee, setMarquee] = React.useState<{
    x: number
    y: number
    w: number
    h: number
  } | null>(null)
  const startRef = React.useRef<{ x: number; y: number; base: string[]; additive: boolean } | null>(
    null,
  )

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return
    const area = areaRef.current
    if (!area) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const rect = area.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    startRef.current = {
      x,
      y,
      base: e.shiftKey ? selected : [],
      additive: e.shiftKey,
    }
    setMarquee({ x, y, w: 0, h: 0 })
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = startRef.current
    const area = areaRef.current
    if (!start || !area) return
    const rect = area.getBoundingClientRect()
    const cx = Math.max(0, Math.min(rect.width, e.clientX - rect.left))
    const cy = Math.max(0, Math.min(rect.height, e.clientY - rect.top))

    const box = {
      x: Math.min(start.x, cx),
      y: Math.min(start.y, cy),
      w: Math.abs(cx - start.x),
      h: Math.abs(cy - start.y),
    }
    setMarquee(box)

    if (box.w < 4 && box.h < 4) return

    const hit: string[] = []
    items.forEach((item) => {
      const el = itemRefs.current[item.id]
      if (!el) return
      const er = el.getBoundingClientRect()
      const left = er.left - rect.left
      const top = er.top - rect.top
      const overlaps =
        left < box.x + box.w &&
        left + er.width > box.x &&
        top < box.y + box.h &&
        top + er.height > box.y
      if (overlaps) hit.push(item.id)
    })

    if (start.additive) {
      setSelected(Array.from(new Set([...start.base, ...hit])))
    } else {
      setSelected(hit)
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    startRef.current = null
    setMarquee(null)
  }

  return (
    <div className={`rg-dsb ${className}`.trim()}>
      <div className="rg-dsb__head">
        <span className="rg-dsb__meta">
          {selected.length} selected · Drag box
        </span>
        {selected.length > 0 ? (
          <button
            type="button"
            className="rg-dsb__clear"
            onClick={() => setSelected([])}
          >
            Clear
          </button>
        ) : null}
      </div>

      <div
        ref={areaRef}
        className="rg-dsb__area"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="rg-dsb__grid">
          {items.map((item) => {
            const on = selected.includes(item.id)
            return (
              <div
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el
                }}
                className="rg-dsb__cell"
                data-selected={on ? "on" : undefined}
              >
                <span className="rg-dsb__gem" aria-hidden="true" />
                <span>{item.label}</span>
              </div>
            )
          })}
        </div>

        {marquee && (marquee.w > 3 || marquee.h > 3) ? (
          <div
            className="rg-dsb__box"
            style={{
              left: marquee.x,
              top: marquee.y,
              width: marquee.w,
              height: marquee.h,
            }}
            aria-hidden="true"
          />
        ) : null}
      </div>
    </div>
  )
}

export default DragSelectBox
