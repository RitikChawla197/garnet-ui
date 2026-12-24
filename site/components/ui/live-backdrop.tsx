"use client"

import * as React from "react"
import "./live-backdrop.css"

export type LiveVariant = "tiles" | "halftone" | "contours" | "ripple"

export interface LiveBackdropProps {
  variant?: LiveVariant
  anchor?: "fixed" | "absolute"
  /** Grid pitch in CSS pixels. Smaller is denser and more expensive. */
  cell?: number
  /** How far the cursor reaches, in CSS pixels. */
  reach?: number
  className?: string
}

/**
 * Canvas rather than DOM, and that is the whole design. A full-bleed tile
 * field at any worthwhile density is thousands of cells; as elements that is
 * thousands of style writes a frame, which is exactly what made the earlier
 * SVG field crawl. On a canvas it is one element, one paint, and a fillRect
 * per cell - which costs almost nothing and lets the grid be dense enough
 * to read as a texture instead of a sprinkle.
 *
 * These are deliberately loud. A background does not have to whisper; it
 * has to look like somebody chose it.
 */
const LIFE = 1.6
const SPEED = 420
const FRONT = 90
const SPAWN_GAP = 26
const MAX_RIPPLES = 10

interface Ripple {
  x: number
  y: number
  t0: number
}

export function LiveBackdrop({
  variant = "tiles",
  anchor = "fixed",
  cell,
  reach = 190,
  className,
}: LiveBackdropProps) {
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const pointer = React.useRef({ x: -9999, y: -9999, on: false })
  const ripples = React.useRef<Ripple[]>([])
  const lastSpawn = React.useRef({ x: -9999, y: -9999 })

  const pitch = cell ?? (variant === "halftone" ? 19 : variant === "contours" ? 26 : 28)

  React.useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    const maybeCtx = canvas.getContext("2d", { alpha: true })
    if (!maybeCtx) return
    /* Typed non-null at the binding rather than relying on narrowing: the
       draw functions below are hoisted declarations, and TypeScript does not
       carry a narrowing into those. */
    const ctx: CanvasRenderingContext2D = maybeCtx

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const parse = (c: string): [number, number, number] => {
      const srgb = c.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i)
      if (srgb) return [+srgb[1] * 255, +srgb[2] * 255, +srgb[3] * 255]
      const rgb = c.match(/(-?[\d.]+)[,\s]+(-?[\d.]+)[,\s]+(-?[\d.]+)/)
      return rgb ? [+rgb[1], +rgb[2], +rgb[3]] : [190, 18, 60]
    }
    let base: [number, number, number] = [190, 18, 60]
    let hot: [number, number, number] = [255, 235, 220]
    const readTones = () => {
      const prev = host.style.color
      host.style.color = "var(--rg-lb-base)"
      base = parse(getComputedStyle(host).color)
      host.style.color = "var(--rg-lb-hot)"
      hot = parse(getComputedStyle(host).color)
      host.style.color = prev
    }
    readTones()
    const mo = new MutationObserver(readTones)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })

    let w = 0
    let h = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = host.clientWidth
      h = host.clientHeight
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    /** Energy at a point: cursor proximity plus any ripple passing over. */
    const energyAt = (x: number, y: number, now: number) => {
      let e = 0
      const p = pointer.current
      if (p.on) {
        const d = Math.hypot(x - p.x, y - p.y)
        if (d < reach) {
          const f = 1 - d / reach
          /* Smoothstep, not f*f. A quadratic still has a non-zero slope
             at the centre, so the surface comes to a POINT under the
             cursor - which is why the contour peak read as a tent rather
             than a hill. 3f^2-2f^3 is flat at both ends: rounded at the
             cursor and blended to nothing at the edge of its reach. */
          e += f * f * (3 - 2 * f)
        }
      }
      const live = ripples.current
      for (let i = 0; i < live.length; i++) {
        const r = live[i]
        const age = (now - r.t0) / 1000
        const d = Math.hypot(x - r.x, y - r.y)
        const off = d - age * SPEED
        if (off > FRONT || off < -FRONT) continue
        const lobe = Math.cos(((off / FRONT) * Math.PI) / 2)
        e += lobe * lobe * (1 - age / LIFE) * 0.9
      }
      return e > 1 ? 1 : e
    }

    const rgba = (c: [number, number, number], a: number) =>
      `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`

    const mix = (a: number): [number, number, number] => [
      base[0] + (hot[0] - base[0]) * a,
      base[1] + (hot[1] - base[1]) * a,
      base[2] + (hot[2] - base[2]) * a,
    ]

    function drawTiles(now: number, drift: number) {
      const size = pitch * 0.62
      for (let y = pitch / 2; y < h + pitch; y += pitch) {
        for (let x = pitch / 2; x < w + pitch; x += pitch) {
          const amb = 0.5 + 0.5 * Math.sin((x + y) * 0.012 + drift)
          const e = energyAt(x, y, now)
          const k = e + amb * 0.14
          const s = size * (0.55 + k * 0.85)
          ctx.fillStyle = rgba(mix(Math.min(1, e * 1.1)), 0.1 + k * 0.85)
          ctx.fillRect(x - s / 2, y - s / 2, s, s)
        }
      }
    }

    function drawHalftone(now: number, drift: number) {
      for (let y = pitch / 2; y < h + pitch; y += pitch) {
        for (let x = pitch / 2; x < w + pitch; x += pitch) {
          const amb = 0.5 + 0.5 * Math.sin(x * 0.01 - y * 0.008 + drift)
          const e = energyAt(x, y, now)
          const r = pitch * 0.09 + (e * 0.46 + amb * 0.1) * pitch
          if (r < 0.3) continue
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fillStyle = rgba(mix(Math.min(1, e * 1.2)), 0.14 + e * 0.8)
          ctx.fill()
        }
      }
    }

    /* Horizontal contour lines pushed up where the energy is, so the cursor
       reads as a peak on a map rather than as a light shining on one. */
    /* Reused across frames: a fresh pair of arrays per row per frame is
       pure garbage for the collector to chase. */
    let cxs = new Float64Array(0)
    let cys = new Float64Array(0)

    function drawContours(now: number, drift: number) {
      const stepX = 7
      ctx.lineWidth = 1.6
      ctx.lineJoin = "round"
      ctx.lineCap = "round"

      const n = Math.floor((w + stepX * 2) / stepX) + 1
      if (cxs.length !== n) {
        cxs = new Float64Array(n)
        cys = new Float64Array(n)
        for (let i = 0; i < n; i++) cxs[i] = -stepX + i * stepX
      }

      for (let y = pitch; y < h + pitch; y += pitch) {
        let peak = 0
        for (let i = 0; i < n; i++) {
          const x = cxs[i]
          const e = energyAt(x, y, now)
          if (e > peak) peak = e
          const amb = Math.sin(x * 0.013 + y * 0.02 + drift) * 3
          cys[i] = y - e * pitch * 3.1 + amb
        }

        ctx.beginPath()
        ctx.moveTo(cxs[0], cys[0])
        /* Quadratic through the midpoints. lineTo between samples leaves
           a chain of flat facets with a visible corner at every one;
           making each sample a CONTROL point and ending each segment at
           the midpoint turns the same samples into one continuous curve.
           lineJoin:"round" cannot do this - it rounds the corner, it does
           not remove it. */
        for (let i = 1; i < n - 1; i++) {
          ctx.quadraticCurveTo(cxs[i], cys[i], (cxs[i] + cxs[i + 1]) / 2, (cys[i] + cys[i + 1]) / 2)
        }
        ctx.lineTo(cxs[n - 1], cys[n - 1])
        ctx.strokeStyle = rgba(mix(Math.min(1, peak * 1.3)), 0.2 + peak * 0.7)
        ctx.stroke()
      }
    }

    function drawRipple(now: number, drift: number) {
      const size = pitch * 0.5
      for (let y = pitch / 2; y < h + pitch; y += pitch) {
        for (let x = pitch / 2; x < w + pitch; x += pitch) {
          const amb = 0.5 + 0.5 * Math.sin((x - y) * 0.01 + drift)
          const e = energyAt(x, y, now)
          const s = size * (0.4 + e * 1.5 + amb * 0.2)
          ctx.beginPath()
          ctx.arc(x, y, s / 2, 0, Math.PI * 2)
          ctx.fillStyle = rgba(mix(Math.min(1, e * 1.2)), 0.12 + e * 0.85)
          ctx.fill()
        }
      }
    }

    const DRAW = {
      tiles: drawTiles,
      halftone: drawHalftone,
      contours: drawContours,
      ripple: drawRipple,
    } as const

    let raf = 0
    let visible = true
    const frame = (now: number) => {
      const live = ripples.current
      for (let i = live.length - 1; i >= 0; i--) {
        if ((now - live[i].t0) / 1000 > LIFE) live.splice(i, 1)
      }
      ctx.clearRect(0, 0, w, h)
      DRAW[variant](now, reduced ? 0 : now * 0.00035)
      raf = visible && !reduced ? requestAnimationFrame(frame) : 0
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting)
        if (visible && !raf) raf = requestAnimationFrame(frame)
      },
      { rootMargin: "100px" },
    )
    io.observe(host)
    raf = requestAnimationFrame(frame)

    /* The pointer is tracked on the window, not the canvas: a background
       sits under the page, so it never receives a pointer event itself.
       The cost of that is every instance hearing every move, so each one
       has to check the pointer is actually within its own box - otherwise
       hovering one card animates every other card on the page. A
       full-bleed instance covers the viewport, so this is always true for
       it and its behaviour is unchanged. */
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (x < 0 || y < 0 || x > r.width || y > r.height) {
        if (pointer.current.on) {
          pointer.current = { ...pointer.current, on: false }
          if (!raf && visible && !reduced) raf = requestAnimationFrame(frame)
        }
        return
      }
      pointer.current = { x, y, on: true }
      const p = lastSpawn.current
      if (variant === "ripple" && Math.hypot(x - p.x, y - p.y) > SPAWN_GAP) {
        lastSpawn.current = { x, y }
        const live = ripples.current
        if (live.length >= MAX_RIPPLES) live.shift()
        live.push({ x, y, t0: performance.now() })
      }
      if (!raf && visible && !reduced) raf = requestAnimationFrame(frame)
    }
    const onLeave = () => {
      pointer.current = { ...pointer.current, on: false }
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerleave", onLeave)

    return () => {
      visible = false
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerleave", onLeave)
    }
  }, [variant, pitch, reach])

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={["rg-lb", className].filter(Boolean).join(" ")}
      data-anchor={anchor}
    >
      <canvas ref={canvasRef} />
    </div>
  )
}

export default LiveBackdrop
