"use client"

import * as React from "react"
import "./glyph-matrix-card.css"
import { useReducedMotion } from "motion/react"

export type GlyphMatrixMode = "glyphs" | "pixels" | "binary"

export interface GlyphMatrixCardProps {
  /** Center floating badge label. */
  label?: string
  /** Secondary token/metric line inside center callout. */
  sublabel?: string
  /** Matrix cell style: monospace symbols, crisp square pixels, or binary 0/1. */
  mode?: GlyphMatrixMode
  className?: string
}

const GLYPHS = ["0", "1", "·", "+", "×", "◆", ":"]

/**
 * Canvas Pixel / Glyph Matrix — HiDPI canvas grid of ASCII/binary/pixel cells
 * rippling outward in --accent around pointer coordinates with a floating callout.
 */
export function GlyphMatrixCard({
  label = "GARNET_SEED",
  sublabel = "Hover or tap to ripple",
  mode = "glyphs",
  className = "",
}: GlyphMatrixCardProps) {
  const reduced = Boolean(useReducedMotion())
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const pointerRef = React.useRef({ x: 0.5, y: 0.5, active: false, pulseAt: 0 })

  React.useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      w = Math.max(160, Math.round(rect.width))
      h = Math.max(120, Math.round(rect.height))
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null
    ro?.observe(wrap)

    const draw = (now: number) => {
      const styles = getComputedStyle(wrap)
      const accent = styles.getPropertyValue("--gmx-accent").trim() || "#c01c3c"
      const muted = styles.getPropertyValue("--gmx-cell").trim() || "rgba(255,255,255,0.22)"

      ctx.clearRect(0, 0, w, h)

      const cell = mode === "pixels" ? 13 : 16
      const cols = Math.floor(w / cell)
      const rows = Math.floor(h / cell)
      const ox = (w - cols * cell) / 2
      const oy = (h - rows * cell) / 2

      const px = pointerRef.current.x * w
      const py = pointerRef.current.y * h
      const radius = pointerRef.current.active ? 115 : 85
      const t = now * 0.0022
      const clickAge = (now - pointerRef.current.pulseAt) * 0.001

      ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = ox + c * cell + cell / 2
          const cy = oy + r * cell + cell / 2
          const dist = Math.hypot(cx - px, cy - py)
          const hash = ((r * 31 + c * 17) % 100) / 100

          const ripple =
            clickAge > 0 && clickAge < 1.2
              ? Math.max(0, 1 - Math.abs(dist - clickAge * 210) / 36) * (1 - clickAge / 1.2)
              : 0

          const ambient = reduced
            ? 0.28 + hash * 0.3
            : 0.2 + 0.28 * Math.sin(t + c * 0.45 + r * 0.35 + hash * 4)

          const proximity = pointerRef.current.active ? Math.max(0, 1 - dist / radius) : 0
          const energy = Math.min(1, Math.max(ambient, proximity * 0.95 + ripple))

          if (proximity > 0.08 || ripple > 0.12) {
            ctx.fillStyle = accent
            ctx.globalAlpha = Math.min(0.95, 0.28 + proximity * 0.72 + ripple * 0.8)
          } else {
            ctx.fillStyle = muted
            ctx.globalAlpha = Math.max(0.14, energy * 0.7)
          }

          if (mode === "pixels") {
            const size = 4 + energy * 4.5
            ctx.beginPath()
            ctx.roundRect(cx - size / 2, cy - size / 2, size, size, 2)
            ctx.fill()
          } else {
            const step = reduced ? 0 : Math.floor(t * (1.2 + hash * 1.6))
            const list = mode === "binary" ? ["0", "1"] : GLYPHS
            const ch = list[(r * 7 + c * 13 + step) % list.length]
            ctx.fillText(ch, cx, cy)
          }
        }
      }

      ctx.globalAlpha = 1
      if (!reduced) {
        raf = window.requestAnimationFrame(draw)
      }
    }

    raf = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [mode, reduced])

  const updatePointer = (clientX: number, clientY: number) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const rect = wrap.getBoundingClientRect()
    pointerRef.current.x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    pointerRef.current.y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    pointerRef.current.active = true
  }

  return (
    <div
      ref={wrapRef}
      className={`rg-gmx ${className}`.trim()}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerEnter={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        pointerRef.current.active = false
      }}
      onClick={(e) => {
        updatePointer(e.clientX, e.clientY)
        pointerRef.current.pulseAt = performance.now()
      }}
    >
      <canvas ref={canvasRef} className="rg-gmx__canvas" aria-hidden="true" />
      <div className="rg-gmx__callout">
        <span className="rg-gmx__dot" aria-hidden="true" />
        <span className="rg-gmx__label">{label}</span>
        {sublabel ? <span className="rg-gmx__sub">{sublabel}</span> : null}
      </div>
    </div>
  )
}

export default GlyphMatrixCard
