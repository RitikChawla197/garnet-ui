"use client"

import * as React from "react"
import "./gravity-tag-pile.css"
import { useReducedMotion } from "motion/react"

export interface GravityTagPileProps {
  tags?: string[]
  className?: string
}

interface Body {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  r: number
}

const DEFAULT_TAGS = ["Motion", "Spring", "Hairline", "WebGL", "Tokens", "Canvas", "Edge", "Orbit"]

/**
 * Kinetic Gravity Tag Pile — Lightweight 2D collision sandbox where hairline
 * pill tokens drop into a natural pile and scatter smoothly on tap.
 */
export function GravityTagPile({
  tags = DEFAULT_TAGS,
  className = "",
}: GravityTagPileProps) {
  const reduced = Boolean(useReducedMotion())
  const boxRef = React.useRef<HTMLDivElement>(null)
  const itemRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const bodiesRef = React.useRef<Body[]>([])
  const [dropId, setDropId] = React.useState(0)

  React.useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const W = box.clientWidth || 300
    const H = box.clientHeight || 136

    bodiesRef.current = tags.map((_, i) => ({
      x: 42 + ((i * 59) % Math.max(80, W - 84)),
      y: reduced ? H - 24 - Math.floor(i / 4) * 28 : 16 + (i % 3) * 16,
      vx: reduced ? 0 : (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 3) * 0.45),
      vy: 0,
      rot: reduced ? 0 : ((i % 5) - 2) * 0.14,
      vr: reduced ? 0 : ((i % 3) - 1) * 0.02,
      r: 22,
    }))

    const syncDom = () => {
      bodiesRef.current.forEach((b, i) => {
        const el = itemRefs.current[i]
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${b.rot.toFixed(3)}rad)`
        }
      })
    }

    if (reduced) {
      syncDom()
      return
    }

    let raf = 0
    const tick = () => {
      const list = bodiesRef.current
      const w = box.clientWidth || W
      const h = box.clientHeight || H

      for (let i = 0; i < list.length; i++) {
        const b = list[i]
        b.vy += 0.38
        b.vx *= 0.992
        b.x += b.vx
        b.y += b.vy
        b.rot += b.vr
        b.vr *= 0.96

        if (b.x < 34) {
          b.x = 34
          b.vx = Math.abs(b.vx) * 0.65
        } else if (b.x > w - 34) {
          b.x = w - 34
          b.vx = -Math.abs(b.vx) * 0.65
        }

        if (b.y > h - 16) {
          b.y = h - 16
          b.vy = Math.abs(b.vy) < 0.8 ? 0 : -Math.abs(b.vy) * 0.42
          b.vx *= 0.9
          b.rot *= 0.88
        }
      }

      // Soft pairwise separation
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i]
          const b = list[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy) || 0.01
          const minD = a.r + b.r
          if (dist < minD) {
            const nx = dx / dist
            const ny = dy / dist
            const push = (minD - dist) * 0.45
            a.x -= nx * push
            a.y -= ny * push
            b.x += nx * push
            b.y += ny * push
          }
        }
      }

      syncDom()
      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [dropId, reduced, tags])

  const scatter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return
    const rect = boxRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = e.clientX - rect.left
    const cy = e.clientY - rect.top
    bodiesRef.current.forEach((b) => {
      const dx = b.x - cx
      const dy = b.y - cy
      const d = Math.max(24, Math.hypot(dx, dy))
      b.vx += (dx / d) * 4.5
      b.vy -= 5.2 + Math.random() * 2.5
      b.vr += (Math.random() - 0.5) * 0.14
    })
  }

  return (
    <div className={`rg-gtp ${className}`.trim()}>
      <div className="rg-gtp__head">
        <span className="rg-gtp__title">Click field to scatter</span>
        <button
          type="button"
          className="rg-gtp__reset"
          onClick={() => setDropId((n) => n + 1)}
        >
          Drop ↻
        </button>
      </div>
      <div ref={boxRef} className="rg-gtp__box" onClick={scatter}>
        {tags.map((tag, i) => (
          <span
            key={tag}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            className="rg-gtp__tag"
            data-accent={i % 3 === 0 ? "on" : undefined}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}

export default GravityTagPile
