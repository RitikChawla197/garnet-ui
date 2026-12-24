"use client"

import * as React from "react"
import "./scratch-card-reveal.css"
import { motion, useReducedMotion } from "motion/react"

export interface ScratchCardRevealProps {
  /** What sits under the foil. */
  children: React.ReactNode
  /** Words printed on the foil. */
  coverLabel?: string
  /** Second line on the foil. */
  coverHint?: string
  /** Radius of the scratch brush in CSS pixels. Defaults to 26. */
  brushSize?: number
  /** Fraction scratched away before the rest clears itself. Defaults to 0.52. */
  revealAt?: number
  /** Fired once, when the card clears. */
  onReveal?: () => void
  /** Skips the foil entirely — useful once a code has already been claimed. */
  revealed?: boolean
  className?: string
}

export function ScratchCardReveal({
  children,
  coverLabel = "Scratch to reveal",
  coverHint,
  brushSize = 26,
  revealAt = 0.52,
  onReveal,
  revealed: controlledRevealed,
  className = "",
}: ScratchCardRevealProps) {
  const reduced = Boolean(useReducedMotion())
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const drawing = React.useRef(false)
  const last = React.useRef<{ x: number; y: number } | null>(null)
  const fired = React.useRef(false)

  const [cleared, setCleared] = React.useState(false)
  const [progress, setProgress] = React.useState(0)

  const revealed = controlledRevealed ?? cleared
  // Reduced motion gets the content outright: scratching is the animation.
  const skipFoil = revealed || reduced

  /** Repaints the foil at the element's current size. */
  const paintFoil = React.useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    /**
     * clientWidth, not getBoundingClientRect. The catalogue's compact view
     * renders this inside `zoom: 0.62`, and a rect is measured in visual
     * pixels while the element's own box - and anything written back to
     * canvas.style - is in unzoomed CSS pixels. Measuring one and assigning
     * it as the other applies the zoom twice, which left the foil covering
     * about 62% of the card from its top-left corner instead of all of it.
     */
    const width = wrap.clientWidth
    const height = wrap.clientHeight
    if (width < 2 || height < 2) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = "source-over"
    ctx.clearRect(0, 0, width, height)

    const grad = ctx.createLinearGradient(0, 0, width, height)
    grad.addColorStop(0, "#2a2a30")
    grad.addColorStop(0.45, "#3a3a42")
    grad.addColorStop(0.55, "#44444e")
    grad.addColorStop(1, "#26262c")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)

    // a faint diagonal weave so the foil does not read as flat grey
    ctx.globalAlpha = 0.07
    ctx.strokeStyle = "#ffffff"
    ctx.lineWidth = 1
    for (let x = -height; x < width; x += 7) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + height, height)
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    ctx.fillStyle = "rgba(237, 237, 239, 0.82)"
    ctx.textAlign = "center"
    ctx.font = "560 13px ui-sans-serif, system-ui, -apple-system, sans-serif"
    ctx.fillText(coverLabel, width / 2, height / 2 + (coverHint ? -4 : 4))
    if (coverHint) {
      ctx.fillStyle = "rgba(237, 237, 239, 0.45)"
      ctx.font = "400 11px ui-monospace, SFMono-Regular, Menlo, monospace"
      ctx.fillText(coverHint, width / 2, height / 2 + 14)
    }
  }, [coverLabel, coverHint])

  React.useEffect(() => {
    if (skipFoil) return
    paintFoil()
    const wrap = wrapRef.current
    if (!wrap || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => paintFoil())
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [paintFoil, skipFoil])

  /** Share of the foil already scratched away. */
  const measure = React.useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !ctx) return 0
    const { width, height } = canvas
    if (width < 2 || height < 2) return 0
    const step = 8 // sample a grid rather than every pixel
    let clear = 0
    let total = 0
    const data = ctx.getImageData(0, 0, width, height).data
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        total++
        if (data[(y * width + x) * 4 + 3] < 24) clear++
      }
    }
    return total ? clear / total : 0
  }, [])

  const scratchTo = React.useCallback(
    (x: number, y: number) => {
      const ctx = canvasRef.current?.getContext("2d")
      if (!ctx) return
      ctx.globalCompositeOperation = "destination-out"
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.lineWidth = brushSize * 2

      const from = last.current
      ctx.beginPath()
      if (from) {
        ctx.moveTo(from.x, from.y)
        ctx.lineTo(x, y)
        ctx.stroke()
      }
      ctx.arc(x, y, brushSize, 0, Math.PI * 2)
      ctx.fill()
      last.current = { x, y }
    },
    [brushSize],
  )

  const pointFrom = (e: React.PointerEvent) => {
    const wrap = wrapRef.current
    if (!wrap) return null
    const rect = wrap.getBoundingClientRect()
    if (rect.width < 1) return null
    /* Same two coordinate spaces as above: the pointer arrives in visual
       pixels, the canvas draws in the element's own. Under zoom they differ,
       so convert - otherwise the scratch lands away from the finger. */
    const scale = wrap.clientWidth / rect.width
    return {
      x: (e.clientX - rect.left) * scale,
      y: (e.clientY - rect.top) * scale,
    }
  }

  const onDown = (e: React.PointerEvent) => {
    if (skipFoil) return
    const p = pointFrom(e)
    if (!p) return
    drawing.current = true
    last.current = null
    e.currentTarget.setPointerCapture(e.pointerId)
    scratchTo(p.x, p.y)
  }

  const onMove = (e: React.PointerEvent) => {
    if (!drawing.current || skipFoil) return
    const p = pointFrom(e)
    if (p) scratchTo(p.x, p.y)
  }

  const finish = (e: React.PointerEvent) => {
    if (!drawing.current) return
    drawing.current = false
    last.current = null
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* capture may already be gone */
    }
    const pct = measure()
    setProgress(pct)
    if (pct >= revealAt && !fired.current) {
      fired.current = true
      setCleared(true)
      onReveal?.()
    }
  }

  /** Keyboard and assistive path: clear it outright. */
  const clearNow = () => {
    if (fired.current) return
    fired.current = true
    setProgress(1)
    setCleared(true)
    onReveal?.()
  }

  return (
    <div className={`rg-scr ${className}`.trim()} data-revealed={revealed ? "true" : "false"}>
      <div className="rg-scr__wrap" ref={wrapRef}>
        <div className="rg-scr__content">{children}</div>

        {!skipFoil && (
          <motion.canvas
            ref={canvasRef}
            className="rg-scr__foil"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={finish}
            onPointerCancel={finish}
            onPointerLeave={finish}
            animate={{ opacity: cleared ? 0 : 1 }}
            transition={{ duration: cleared ? 0.5 : 0, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden
          />
        )}
      </div>

      {!revealed && (
        <div className="rg-scr__foot">
          <span className="rg-scr__track" aria-hidden>
            <span className="rg-scr__fill" style={{ transform: `scaleX(${Math.min(1, progress / revealAt)})` }} />
          </span>
          <button type="button" className="rg-scr__skip" onClick={clearNow}>
            {reduced ? "Reveal" : "Reveal without scratching"}
          </button>
        </div>
      )}
    </div>
  )
}

export default ScratchCardReveal
