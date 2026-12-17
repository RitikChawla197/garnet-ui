"use client"

import * as React from "react"
import "./resizable-split-panes.css"
import { useReducedMotion } from "motion/react"

export interface ResizableSplitPanesProps {
  /** Initial left pane width percentage (between minSplit and maxSplit). Defaults to 44. */
  defaultSplit?: number
  minSplit?: number
  maxSplit?: number
  leftTitle?: string
  rightTitle?: string
  left?: React.ReactNode
  right?: React.ReactNode
  showPresets?: boolean
  onSplitChange?: (percent: number) => void
  className?: string
}

const PRESETS = [30, 50, 70]

/**
 * Resizable Split Panes — Pointer + keyboard draggable split divider with snap
 * presets and zero external split-pane package.
 */
export function ResizableSplitPanes({
  defaultSplit = 44,
  minSplit = 20,
  maxSplit = 80,
  leftTitle = "Explorer",
  rightTitle = "Preview",
  left,
  right,
  showPresets = true,
  onSplitChange,
  className = "",
}: ResizableSplitPanesProps) {
  const reduced = Boolean(useReducedMotion())
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [split, setSplit] = React.useState(() => Math.min(maxSplit, Math.max(minSplit, defaultSplit)))
  const [dragging, setDragging] = React.useState(false)

  const commitSplit = React.useCallback(
    (next: number) => {
      const clamped = Math.round(Math.min(maxSplit, Math.max(minSplit, next)))
      setSplit(clamped)
      onSplitChange?.(clamped)
    },
    [maxSplit, minSplit, onSplitChange],
  )

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    setDragging(true)
  }

  const onDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    if (rect.width <= 0) return
    const pct = ((e.clientX - rect.left) / rect.width) * 100
    commitSplit(pct)
  }

  const stopDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    setDragging(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 12 : 4
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      commitSplit(split - step)
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      commitSplit(split + step)
    } else if (e.key === "Home") {
      e.preventDefault()
      commitSplit(minSplit)
    } else if (e.key === "End") {
      e.preventDefault()
      commitSplit(maxSplit)
    }
  }

  return (
    <div
      className={`rg-rsp ${className}`.trim()}
      data-dragging={dragging ? "on" : undefined}
      data-reduced={reduced ? "on" : undefined}
    >
      {showPresets ? (
        <div className="rg-rsp__bar">
          <span className="rg-rsp__readout">
            {split}% / {100 - split}%
          </span>
          <div className="rg-rsp__presets" role="group" aria-label="Split presets">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                className="rg-rsp__preset"
                data-active={Math.abs(split - p) <= 2 ? "on" : undefined}
                onClick={() => commitSplit(p)}
              >
                {p}/{100 - p}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div ref={containerRef} className="rg-rsp__split">
        <div className="rg-rsp__pane rg-rsp__pane--left" style={{ width: `${split}%` }}>
          <div className="rg-rsp__pane-head">{leftTitle}</div>
          <div className="rg-rsp__pane-body">
            {left ?? (
              <ul className="rg-rsp__tree">
                <li data-active="on">button.tsx</li>
                <li>dock.tsx</li>
                <li>globe.tsx</li>
              </ul>
            )}
          </div>
        </div>

        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Resize split panes"
          aria-valuemin={minSplit}
          aria-valuemax={maxSplit}
          aria-valuenow={split}
          className="rg-rsp__handle"
          onPointerDown={startDrag}
          onPointerMove={onDrag}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onDoubleClick={() => commitSplit(50)}
          onKeyDown={handleKeyDown}
        >
          <span className="rg-rsp__grip" aria-hidden="true" />
        </div>

        <div className="rg-rsp__pane rg-rsp__pane--right">
          <div className="rg-rsp__pane-head">{rightTitle}</div>
          <div className="rg-rsp__pane-body">
            {right ?? (
              <div className="rg-rsp__preview-box">
                <span className="rg-rsp__preview-badge">Live Canvas</span>
                <span className="rg-rsp__preview-val">{100 - split}% width</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResizableSplitPanes
