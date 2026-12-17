"use client"

import * as React from "react"
import "./infinite-tunnel.css"
import { useReducedMotion } from "motion/react"

export type TunnelShape = "square" | "diamond" | "ring"

export interface InfiniteTunnelProps {
  /** Frame geometry (`square`, `diamond`, `ring`). */
  shape?: TunnelShape
  /** Depth travel speed multiplier (`0.4` .. `3`). */
  speed?: number
  className?: string
}

/**
 * Infinite Tunnel — HiDPI perspective depth tunnel with pointer steering,
 * wheel velocity boost, configurable geometry, and reduced-motion freeze.
 */
export function InfiniteTunnel({
  shape: controlledShape,
  speed: controlledSpeed,
  className = "",
}: InfiniteTunnelProps) {
  const reduced = Boolean(useReducedMotion())
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [internalShape, setInternalShape] = React.useState<TunnelShape>("diamond")
  const [boost, setBoost] = React.useState<1 | 2 | 0>(1)
  const steerRef = React.useRef({ x: 0, y: 0, tx: 0, ty: 0, wheelBoost: 0 })

  const shape = controlledShape ?? internalShape
  const speed = controlledSpeed ?? boost

  React.useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let raf = 0
    let w = 340
    let h = 148
    let phase = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      w = Math.max(180, Math.round(rect.width))
      h = Math.max(120, Math.round(rect.height))
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null
    ro?.observe(wrap)

    const draw = () => {
      const cs = getComputedStyle(wrap)
      const accent = cs.getPropertyValue("--itn-accent").trim() || "#c01c3c"
      const strokeRgb = cs.getPropertyValue("--itn-ring").trim() || "237, 237, 239"

      ctx.clearRect(0, 0, w, h)

      const st = steerRef.current
      st.x += (st.tx - st.x) * 0.08
      st.y += (st.ty - st.y) * 0.08
      st.wheelBoost *= 0.92

      if (!reduced && speed > 0) {
        phase = (phase + 0.0085 * speed + st.wheelBoost * 0.02) % 1
      }

      const cx = w * 0.5 + st.x * 36
      const cy = h * 0.5 + st.y * 22
      const rings = 12
      const maxSpan = Math.max(w, h) * 0.78

      // Radial guide rays
      ctx.lineWidth = 1
      ctx.strokeStyle = `rgba(${strokeRgb}, 0.08)`
      const rayAngles = shape === "diamond" ? [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2] : [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]
      for (const ang of rayAngles) {
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(ang) * maxSpan, cy + Math.sin(ang) * maxSpan)
        ctx.stroke()
      }

      for (let i = 0; i < rings; i++) {
        const t = ((i / rings) + phase) % 1
        // Exponential perspective growth
        const depth = Math.pow(t, 2.35)
        const rad = 6 + depth * maxSpan
        const alpha = Math.sin(t * Math.PI) * 0.62
        const ox = cx - st.x * 36 * depth * 0.45
        const oy = cy - st.y * 22 * depth * 0.45

        ctx.lineWidth = 1 + depth * 0.8
        if (i === 0 || i === 4) {
          ctx.globalAlpha = alpha * 0.9
          ctx.strokeStyle = accent
        } else {
          ctx.globalAlpha = 1
          ctx.strokeStyle = `rgba(${strokeRgb}, ${(alpha * 0.42).toFixed(3)})`
        }

        ctx.beginPath()
        if (shape === "ring") {
          ctx.ellipse(ox, oy, rad, rad * 0.56, 0, 0, Math.PI * 2)
        } else if (shape === "diamond") {
          ctx.moveTo(ox, oy - rad * 0.68)
          ctx.lineTo(ox + rad * 1.05, oy)
          ctx.lineTo(ox, oy + rad * 0.68)
          ctx.lineTo(ox - rad * 1.05, oy)
          ctx.closePath()
        } else {
          const rw = rad * 1.5
          const rh = rad * 0.92
          ctx.rect(ox - rw * 0.5, oy - rh * 0.5, rw, rh)
        }
        ctx.stroke()
      }

      ctx.globalAlpha = 1
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(cx, cy, 3, 0, Math.PI * 2)
      ctx.fill()

      if (!reduced) {
        raf = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [shape, speed, reduced])

  return (
    <div className={`rg-itn ${className}`.trim()}>
      <div
        ref={wrapRef}
        className="rg-itn__stage"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          steerRef.current.tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2
          steerRef.current.ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2
        }}
        onPointerLeave={() => {
          steerRef.current.tx = 0
          steerRef.current.ty = 0
        }}
        onWheel={() => {
          steerRef.current.wheelBoost = Math.min(2.5, steerRef.current.wheelBoost + 0.55)
        }}
      >
        <canvas ref={canvasRef} className="rg-itn__canvas" aria-hidden="true" />
        <span className="rg-itn__tag">DEPTH WARP · {shape.toUpperCase()}</span>
      </div>

      {controlledShape === undefined || controlledSpeed === undefined ? (
        <div className="rg-itn__controls">
          {controlledShape === undefined
            ? (["diamond", "square", "ring"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  data-active={shape === s ? "on" : undefined}
                  onClick={() => setInternalShape(s)}
                >
                  {s}
                </button>
              ))
            : null}
          {controlledSpeed === undefined ? (
            <button
              type="button"
              data-active={boost > 0 ? "on" : undefined}
              onClick={() => setBoost((b) => (b === 1 ? 2 : b === 2 ? 0 : 1))}
            >
              {boost === 0 ? "Paused" : `${boost}x`}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default InfiniteTunnel
