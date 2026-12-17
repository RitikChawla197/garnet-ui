"use client"

import * as React from "react"
import "./particle-constellation.css"
import { useReducedMotion } from "motion/react"

export type ConstellationDensity = "low" | "med" | "high"
export type ConstellationForce = "repel" | "attract"

export interface ParticleConstellationProps {
  /** Number of star nodes (`low` = 24, `med` = 40, `high` = 60). */
  density?: ConstellationDensity
  /** Maximum distance in px to draw connecting edges. */
  connectionDistance?: number
  /** Pointer interaction field (`repel` or `attract`). */
  force?: ConstellationForce
  title?: string
  className?: string
}

interface NodePt {
  x: number
  y: number
  vx: number
  vy: number
  r: number
}

const COUNTS: Record<ConstellationDensity, number> = {
  low: 24,
  med: 40,
  high: 60,
}

/**
 * Particle Constellation — HiDPI canvas constellation where drifting nodes link
 * dynamically on proximity and respond to pointer repulsion or attraction.
 */
export function ParticleConstellation({
  density: controlledDensity,
  connectionDistance = 76,
  force: controlledForce,
  title = "Neural Constellation",
  className = "",
}: ParticleConstellationProps) {
  const reduced = Boolean(useReducedMotion())
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [internalDensity, setInternalDensity] = React.useState<ConstellationDensity>("med")
  const [internalForce, setInternalForce] = React.useState<ConstellationForce>("repel")
  const pointerRef = React.useRef({ x: 0.5, y: 0.5, active: false })

  const density = controlledDensity ?? internalDensity
  const force = controlledForce ?? internalForce

  React.useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let raf = 0
    let w = 320
    let h = 152
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const count = COUNTS[density]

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

    const nodes: NodePt[] = Array.from({ length: count }, (_, i) => {
      const s1 = Math.sin(i * 12.9898 + 4.1) * 43758.5453
      const s2 = Math.sin(i * 78.233 + 1.7) * 43758.5453
      const rx = s1 - Math.floor(s1)
      const ry = s2 - Math.floor(s2)
      const ang = ((i * 137.5) % 360) * (Math.PI / 180)
      const spd = 0.24 + (i % 4) * 0.08
      return {
        x: rx * w,
        y: ry * h,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.2 + (i % 3) * 0.55,
      }
    })

    const drawFrame = () => {
      const cs = getComputedStyle(wrap)
      const accent = cs.getPropertyValue("--pcn-accent").trim() || "#c01c3c"
      const dotColor = cs.getPropertyValue("--pcn-dot").trim() || "rgba(237,237,239,0.52)"
      const lineBase = cs.getPropertyValue("--pcn-edge").trim() || "237, 237, 239"

      ctx.clearRect(0, 0, w, h)

      const px = pointerRef.current.x * w
      const py = pointerRef.current.y * h
      const pointerActive = pointerRef.current.active

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        if (!reduced) {
          if (pointerActive) {
            const dx = n.x - px
            const dy = n.y - py
            const dist = Math.hypot(dx, dy)
            if (dist > 1 && dist < 96) {
              const str = ((96 - dist) / 96) * 0.55 * (force === "repel" ? 1 : -0.75)
              n.vx += (dx / dist) * str
              n.vy += (dy / dist) * str
            }
          }

          n.vx *= 0.985
          n.vy *= 0.985
          const speed = Math.hypot(n.vx, n.vy)
          if (speed < 0.14) {
            n.vx += Math.cos(i * 1.1) * 0.05
            n.vy += Math.sin(i * 1.1) * 0.05
          }

          n.x += n.vx
          n.y += n.vy

          if (n.x < 4) {
            n.x = 4
            n.vx = Math.abs(n.vx)
          } else if (n.x > w - 4) {
            n.x = w - 4
            n.vx = -Math.abs(n.vx)
          }
          if (n.y < 4) {
            n.y = 4
            n.vy = Math.abs(n.vy)
          } else if (n.y > h - 4) {
            n.y = h - 4
            n.vy = -Math.abs(n.vy)
          }
        }
      }

      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < connectionDistance) {
            const alpha = (1 - d / connectionDistance) * 0.24
            ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }

        if (pointerActive) {
          const dp = Math.hypot(a.x - px, a.y - py)
          if (dp < connectionDistance * 1.15) {
            ctx.globalAlpha = (1 - dp / (connectionDistance * 1.15)) * 0.65
            ctx.strokeStyle = accent
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(px, py)
            ctx.stroke()
            ctx.globalAlpha = 1
          }
        }
      }

      for (const n of nodes) {
        const near = pointerActive && Math.hypot(n.x - px, n.y - py) < connectionDistance
        ctx.fillStyle = near ? accent : dotColor
        ctx.beginPath()
        ctx.arc(n.x, n.y, near ? n.r + 0.7 : n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (pointerActive) {
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(px, py, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) {
        raf = requestAnimationFrame(drawFrame)
      }
    }

    drawFrame()
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [density, connectionDistance, force, reduced])

  const handlePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    pointerRef.current.x = (e.clientX - rect.left) / Math.max(1, rect.width)
    pointerRef.current.y = (e.clientY - rect.top) / Math.max(1, rect.height)
    pointerRef.current.active = true
  }

  return (
    <div className={`rg-pcn ${className}`.trim()}>
      <div
        ref={wrapRef}
        className="rg-pcn__stage"
        onPointerMove={handlePointer}
        onPointerEnter={handlePointer}
        onPointerLeave={() => {
          pointerRef.current.active = false
        }}
      >
        <canvas ref={canvasRef} className="rg-pcn__canvas" aria-hidden="true" />
        <div className="rg-pcn__meta">
          <span className="rg-pcn__dot" aria-hidden="true" />
          <span className="rg-pcn__title">{title}</span>
          <span className="rg-pcn__badge">{COUNTS[density]} nodes</span>
        </div>
      </div>

      {controlledDensity === undefined || controlledForce === undefined ? (
        <div className="rg-pcn__controls">
          {controlledDensity === undefined
            ? (["low", "med", "high"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  data-active={internalDensity === d ? "on" : undefined}
                  onClick={() => setInternalDensity(d)}
                >
                  {d}
                </button>
              ))
            : null}
          {controlledForce === undefined ? (
            <button
              type="button"
              data-active="on"
              onClick={() => setInternalForce((f) => (f === "repel" ? "attract" : "repel"))}
            >
              {force === "repel" ? "Repel" : "Attract"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default ParticleConstellation
