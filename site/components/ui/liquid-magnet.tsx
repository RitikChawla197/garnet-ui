"use client"

import * as React from "react"
import "./liquid-magnet.css"
import { useReducedMotion } from "motion/react"

export type MagnetPalette = "accent" | "mono"

export interface LiquidMagnetProps {
  /** Number of viscous physics droplets (`4` .. `9`). */
  blobs?: number
  /** Force multiplier toward cursor (`0.4` .. `2.0`). */
  attraction?: number
  /** Visual palette (`accent` or `mono`). */
  palette?: MagnetPalette
  className?: string
}

interface BlobState {
  x: number
  y: number
  vx: number
  vy: number
  ax: number
  ay: number
  r: number
}

/**
 * Liquid Magnet — Multi-blob gooey metaball field that attracts, merges cleanly
 * through an SVG alpha threshold filter, and relaxes back on pointer exit.
 */
export function LiquidMagnet({
  blobs = 6,
  attraction: controlledAttraction,
  palette: controlledPalette,
  className = "",
}: LiquidMagnetProps) {
  const reduced = Boolean(useReducedMotion())
  const uid = React.useId().replace(/[^\w-]/g, "")
  const stageRef = React.useRef<HTMLDivElement>(null)
  const circlesRef = React.useRef<(SVGCircleElement | null)[]>([])
  const [viscosity, setViscosity] = React.useState<"soft" | "heavy">("soft")
  const [internalPalette, setInternalPalette] = React.useState<MagnetPalette>("accent")
  const pointerRef = React.useRef({ x: 170, y: 74, active: false })

  const attraction = controlledAttraction ?? (viscosity === "heavy" ? 1.55 : 0.9)
  const palette = controlledPalette ?? internalPalette
  const blobCount = Math.max(4, Math.min(9, blobs))

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const w = Math.max(220, rect.width || 340)
    const h = Math.max(120, rect.height || 148)

    const items: BlobState[] = Array.from({ length: blobCount }, (_, i) => {
      const ang = (i / blobCount) * Math.PI * 2
      const ax = w * 0.5 + Math.cos(ang) * 58
      const ay = h * 0.5 + Math.sin(ang) * 32
      return {
        x: ax,
        y: ay,
        vx: 0,
        vy: 0,
        ax,
        ay,
        r: i === 0 ? 22 : 13 + (i % 3) * 4,
      }
    })

    let raf = 0
    const step = (now: number) => {
      const px = pointerRef.current.x
      const py = pointerRef.current.y
      const active = pointerRef.current.active
      const damp = viscosity === "heavy" ? 0.88 : 0.84

      for (let i = 0; i < items.length; i++) {
        const b = items[i]
        if (!reduced) {
          const idleX = b.ax + Math.cos(now * 0.0014 + i * 1.4) * 10
          const idleY = b.ay + Math.sin(now * 0.0018 + i * 1.1) * 7
          const tx = active ? px + Math.cos(now * 0.002 + i * 1.1) * (i === 0 ? 0 : 12) : idleX
          const ty = active ? py + Math.sin(now * 0.002 + i * 1.1) * (i === 0 ? 0 : 10) : idleY
          const pull = active ? 0.055 * attraction : 0.032

          b.vx = (b.vx + (tx - b.x) * pull) * damp
          b.vy = (b.vy + (ty - b.y) * pull) * damp
          b.x += b.vx
          b.y += b.vy
        }

        const el = circlesRef.current[i]
        if (el) {
          el.setAttribute("cx", b.x.toFixed(1))
          el.setAttribute("cy", b.y.toFixed(1))
        }
      }

      if (!reduced) {
        raf = requestAnimationFrame(step)
      }
    }

    step(0)
    return () => cancelAnimationFrame(raf)
  }, [blobCount, attraction, viscosity, reduced])

  const handlePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    pointerRef.current.x = e.clientX - r.left
    pointerRef.current.y = e.clientY - r.top
    pointerRef.current.active = true
  }

  return (
    <div className={`rg-lmg ${className}`.trim()} data-palette={palette}>
      <div
        ref={stageRef}
        className="rg-lmg__stage"
        onPointerMove={handlePointer}
        onPointerEnter={handlePointer}
        onPointerLeave={() => {
          pointerRef.current.active = false
        }}
      >
        <svg className="rg-lmg__svg" viewBox="0 0 340 148" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <filter id={`${uid}-goo`}>
              <feGaussianBlur in="SourceGraphic" stdDeviation={viscosity === "heavy" ? "10" : "7.5"} result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
          <g filter={`url(#${uid}-goo)`}>
            {Array.from({ length: blobCount }, (_, i) => (
              <circle
                key={i}
                ref={(el) => {
                  circlesRef.current[i] = el
                }}
                cx={170}
                cy={74}
                r={i === 0 ? 22 : 13 + (i % 3) * 4}
                className={i % 2 === 0 ? "rg-lmg__blob--hi" : "rg-lmg__blob"}
              />
            ))}
          </g>
        </svg>

        <span className="rg-lmg__caption">
          {reduced ? "Reduced motion · static droplets" : "Hover to merge · pull to split"}
        </span>
      </div>

      {controlledAttraction === undefined || controlledPalette === undefined ? (
        <div className="rg-lmg__controls">
          {controlledAttraction === undefined ? (
            <button
              type="button"
              data-active="on"
              onClick={() => setViscosity((v) => (v === "soft" ? "heavy" : "soft"))}
            >
              Viscosity: {viscosity}
            </button>
          ) : null}
          {controlledPalette === undefined ? (
            <button
              type="button"
              data-active={palette === "accent" ? "on" : undefined}
              onClick={() => setInternalPalette((p) => (p === "accent" ? "mono" : "accent"))}
            >
              Palette: {palette}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default LiquidMagnet
