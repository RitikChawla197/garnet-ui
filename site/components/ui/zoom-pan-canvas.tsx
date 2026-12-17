"use client"

import * as React from "react"
import "./zoom-pan-canvas.css"
import { useReducedMotion } from "motion/react"

export interface ZoomPanCanvasProps {
  minZoom?: number
  maxZoom?: number
  children?: React.ReactNode
  className?: string
}

/**
 * Pinch-Zoom Pan Canvas — Lightweight gesture viewport with wheel/pinch zoom,
 * pointer drag pan, double-click reset, and bounds clamping.
 */
export function ZoomPanCanvas({
  minZoom = 0.65,
  maxZoom = 2.2,
  children,
  className = "",
}: ZoomPanCanvasProps) {
  const reduced = Boolean(useReducedMotion())
  const [scale, setScale] = React.useState(1)
  const [offset, setOffset] = React.useState({ x: 0, y: 0 })
  const [dragging, setDragging] = React.useState(false)
  const startRef = React.useRef({ x: 0, y: 0, ox: 0, oy: 0 })

  const clampScale = (s: number) => Math.max(minZoom, Math.min(maxZoom, Number(s.toFixed(2))))
  const clampOffset = (x: number, y: number) => ({
    x: Math.max(-120, Math.min(120, x)),
    y: Math.max(-70, Math.min(70, y)),
  })

  const reset = () => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.14 : -0.14
    setScale((s) => clampScale(s + delta))
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    startRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setOffset(
      clampOffset(
        startRef.current.ox + (e.clientX - startRef.current.x),
        startRef.current.oy + (e.clientY - startRef.current.y),
      ),
    )
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    setDragging(false)
  }

  return (
    <div
      className={`rg-zpc ${className}`.trim()}
      data-dragging={dragging ? "on" : undefined}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={reset}
    >
      <div className="rg-zpc__hud">
        <span className="rg-zpc__zoom">{Math.round(scale * 100)}%</span>
        <div className="rg-zpc__controls">
          <button type="button" aria-label="Zoom out" onClick={() => setScale((s) => clampScale(s - 0.2))}>
            −
          </button>
          <button type="button" aria-label="Zoom in" onClick={() => setScale((s) => clampScale(s + 0.2))}>
            +
          </button>
          <button type="button" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      <div
        className="rg-zpc__stage"
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
          transition: dragging || reduced ? "none" : "transform 0.16s cubic-bezier(0.32, 0.72, 0, 1)",
        }}
      >
        {children ?? (
          <div className="rg-zpc__diagram">
            <span className="rg-zpc__node">Core</span>
            <span className="rg-zpc__wire" aria-hidden="true" />
            <span className="rg-zpc__node rg-zpc__node--hi">Edge</span>
            <span className="rg-zpc__wire" aria-hidden="true" />
            <span className="rg-zpc__node">Audit</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default ZoomPanCanvas
