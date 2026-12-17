"use client"

import * as React from "react"
import "./confetti-burst.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ConfettiBurstProps {
  /** Primary button label before trigger. */
  label?: string
  /** Temporary confirmation label after trigger. */
  successLabel?: string
  /** Incrementing number that triggers a programmatic particle burst. */
  trigger?: number
  /** Number of confetti particles spawned per burst. Defaults to 44. */
  particleCount?: number
  onBurst?: () => void
  className?: string
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rot: number
  vrot: number
  color: string
  life: number
  maxLife: number
}

const PRESS = { type: "spring", stiffness: 520, damping: 22, mass: 0.5 } as const
const SWAP = { type: "spring", duration: 0.36, bounce: 0.14 } as const
const INSTANT = { duration: 0 } as const

/**
 * Confetti / Particle Burst — HiDPI canvas particle emitter triggered on click
 * or state change, cleanly disabled under prefers-reduced-motion.
 */
export function ConfettiBurst({
  label = "Complete Deploy",
  successLabel = "Deployed!",
  trigger = 0,
  particleCount = 44,
  onBurst,
  className = "",
}: ConfettiBurstProps) {
  const reduced = Boolean(useReducedMotion())
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const particlesRef = React.useRef<Particle[]>([])
  const rafRef = React.useRef<number>(0)
  const [burstCount, setBurstCount] = React.useState(0)
  const [done, setDone] = React.useState(false)

  const spawn = React.useCallback(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    setBurstCount((c) => c + 1)
    setDone(true)
    window.setTimeout(() => setDone(false), 1200)
    onBurst?.()

    if (reduced) return

    const rect = wrap.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(200, Math.round(rect.width)) * dpr
    canvas.height = Math.max(140, Math.round(rect.height)) * dpr
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const accent = getComputedStyle(wrap).getPropertyValue("--cfb-accent").trim() || "#c01c3c"
    const palette = [accent, "#3fb98a", "#38bdf8", "#f59e0b", "#ededef"]
    const originX = rect.width / 2
    const originY = rect.height * 0.56

    for (let i = 0; i < particleCount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9
      const speed = 3.2 + Math.random() * 5.2
      particlesRef.current.push({
        x: originX + (Math.random() - 0.5) * 18,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        w: 4 + Math.random() * 4,
        h: 2.5 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: palette[i % palette.length],
        life: 0,
        maxLife: 48 + Math.random() * 26,
      })
    }

    if (rafRef.current) return

    const tick = () => {
      const list = particlesRef.current
      const w = rect.width
      const h = rect.height
      ctx.clearRect(0, 0, w, h)

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.life += 1
        p.vy += 0.22
        p.vx *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vrot

        if (p.life >= p.maxLife || p.y > h + 16) {
          list.splice(i, 1)
          continue
        }

        const alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 1.8))
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = 0
        ctx.clearRect(0, 0, w, h)
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)
  }, [onBurst, particleCount, reduced])

  React.useEffect(() => {
    if (trigger > 0) spawn()
  }, [trigger, spawn])

  React.useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <div ref={wrapRef} className={`rg-cfb ${className}`.trim()}>
      <canvas ref={canvasRef} className="rg-cfb__canvas" aria-hidden="true" />
      <div className="rg-cfb__card">
        <span className="rg-cfb__eyebrow">Release Readiness</span>
        <p className="rg-cfb__desc">
          {burstCount > 0 ? `Celebrated ${burstCount}× via HiDPI canvas` : "Trigger confetti ribbons on confirm"}
        </p>
        <motion.button
          type="button"
          className="rg-cfb__btn"
          data-done={done ? "on" : undefined}
          whileTap={reduced ? undefined : { scale: 0.95 }}
          transition={PRESS}
          onClick={spawn}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={done ? "done" : "idle"}
              className="rg-cfb__btn-copy"
              initial={reduced ? undefined : { opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={reduced ? INSTANT : SWAP}
            >
              {done ? successLabel : label}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  )
}

export default ConfettiBurst
