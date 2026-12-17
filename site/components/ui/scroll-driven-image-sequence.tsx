"use client"

import * as React from "react"
import "./scroll-driven-image-sequence.css"
import { useReducedMotion, useScroll, useSpring } from "motion/react"

export interface ScrollDrivenImageSequenceProps {
  /** Optional array of image URLs to preload and scrub across. */
  frames?: string[]
  /** Number of procedural frames when `frames` is omitted. Defaults to 36. */
  frameCount?: number
  /** Custom canvas frame renderer when using procedural sequences. */
  renderFrame?: (
    ctx: CanvasRenderingContext2D,
    frameIndex: number,
    totalFrames: number,
    width: number,
    height: number,
    accent: string,
  ) => void
  /** Optional scroll container height in pixels. Omit to bind to page scroll. */
  height?: number
  title?: string
  className?: string
}

const SCRUB_SPRING = { stiffness: 320, damping: 32, mass: 0.35 } as const

function drawHardwareSequence(
  ctx: CanvasRenderingContext2D,
  progressT: number,
  width: number,
  height: number,
  accent: string,
  mutedColor: string,
  fgColor: string,
) {
  const t = Math.min(1, Math.max(0, progressT))
  ctx.clearRect(0, 0, width, height)

  const cx = width / 2
  const cy = height / 2
  const minDim = Math.min(width, height)
  const scale = Math.max(0.72, Math.min(1.35, minDim / 128))

  // Radial field glow expanding smoothly with sequence progress
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, minDim * (0.48 + t * 0.25))
  glow.addColorStop(0, `${accent}${t > 0.1 ? "34" : "20"}`)
  glow.addColorStop(1, "transparent")
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  // Precision crosshair axis lines
  ctx.save()
  ctx.strokeStyle = `${mutedColor}28`
  ctx.lineWidth = 1
  ctx.setLineDash([3, 4])
  ctx.beginPath()
  ctx.moveTo(cx - 108 * scale, cy)
  ctx.lineTo(cx + 108 * scale, cy)
  ctx.moveTo(cx, cy - 52 * scale)
  ctx.lineTo(cx, cy + 52 * scale)
  ctx.stroke()
  ctx.restore()

  // Exploded stacked hardware rings: Chassis -> Optical Core -> Sensor Grid -> Aperture Lens
  const layers = 4
  const separation = (5 + t * 18) * scale
  const tiltY = (0.36 + t * 0.12)

  for (let i = 0; i < layers; i += 1) {
    const offset = (i - (layers - 1) / 2) * separation
    const radius = (46 - i * 5.5 + t * (i * 2.5)) * scale
    const ry = radius * tiltY
    const rot = (i % 2 === 0 ? 1 : -1) * t * 0.45

    ctx.save()
    ctx.translate(cx, cy - offset * 0.75)
    ctx.rotate(rot)

    // Layer plate
    ctx.beginPath()
    ctx.ellipse(0, 0, radius, ry, 0, 0, Math.PI * 2)
    ctx.fillStyle = i === layers - 1 ? `${accent}28` : `${mutedColor}1c`
    ctx.fill()
    ctx.lineWidth = i === layers - 1 ? 1.8 : 1.15
    ctx.strokeStyle = i === layers - 1 ? accent : `${mutedColor}70`
    ctx.stroke()

    // Precision tick marks around active optic ring
    if (i === layers - 1 || i === 1) {
      const tickCount = 12
      for (let k = 0; k < tickCount; k += 1) {
        const a = (k / tickCount) * Math.PI * 2 + t * Math.PI * 0.65
        const tx = Math.cos(a) * radius * 0.84
        const ty = Math.sin(a) * ry * 0.84
        ctx.beginPath()
        ctx.arc(tx, ty, i === layers - 1 ? 1.6 : 1.1, 0, Math.PI * 2)
        ctx.fillStyle = i === layers - 1 ? fgColor : `${mutedColor}88`
        ctx.fill()
      }
    }

    ctx.restore()
  }

  // Orbiting shutter / focus indicator synchronized smoothly to continuous t
  const orbitAngle = -Math.PI * 0.5 + t * Math.PI * 2
  const ox = cx + Math.cos(orbitAngle) * 76 * scale
  const oy = cy + Math.sin(orbitAngle) * 28 * scale
  ctx.beginPath()
  ctx.arc(ox, oy, 4.2 * scale, 0, Math.PI * 2)
  ctx.fillStyle = accent
  ctx.fill()
  ctx.beginPath()
  ctx.arc(ox, oy, 7.5 * scale, 0, Math.PI * 2)
  ctx.strokeStyle = `${accent}66`
  ctx.lineWidth = 1
  ctx.stroke()
}

/**
 * Scroll-Driven Image Sequence — Smooth spring-interpolated 60fps sequence scrubbing
 * via container scroll, range scrubber slider, or auto-preview playback.
 */
export function ScrollDrivenImageSequence({
  frames,
  frameCount = 36,
  renderFrame,
  height = 196,
  title = "Hardware Explode",
  className = "",
}: ScrollDrivenImageSequenceProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollerRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const loadedImagesRef = React.useRef<HTMLImageElement[]>([])

  const total = frames?.length ? frames.length : frameCount
  const [progress, setProgress] = React.useState(0)
  const [autoPlay, setAutoPlay] = React.useState(false)
  const [canvasBox, setCanvasBox] = React.useState({ w: 320, h: 120 })
  const smoothProgress = useSpring(0, SCRUB_SPRING)

  React.useEffect(() => {
    if (!frames?.length) {
      loadedImagesRef.current = []
      return
    }
    loadedImagesRef.current = frames.map((src) => {
      const img = new Image()
      img.src = src
      return img
    })
  }, [frames])

  // Observe canvas size so initial draw & fullscreen resize stay crisp
  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof ResizeObserver === "undefined") return
    const updateSize = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w > 0 && h > 0) setCanvasBox({ w, h })
    }
    updateSize()
    const obs = new ResizeObserver(updateSize)
    obs.observe(canvas)
    return () => obs.disconnect()
  }, [])

  const { scrollYProgress } = useScroll(
    height !== undefined ? { container: scrollerRef } : undefined,
  )

  React.useEffect(() => {
    if (reduced) return
    return scrollYProgress.on("change", (v) => {
      smoothProgress.set(v)
      setProgress(v)
    })
  }, [scrollYProgress, smoothProgress, reduced])

  // Smooth optional Auto-Play ping-pong scrub
  React.useEffect(() => {
    if (!autoPlay || reduced) return
    let raf = 0
    let start: number | null = null
    const step = (ts: number) => {
      if (start === null) start = ts
      const elapsed = (ts - start) / 1000
      const pingPong = 0.5 - 0.5 * Math.cos(elapsed * 1.45)
      smoothProgress.set(pingPong)
      setProgress(pingPong)
      if (scrollerRef.current) {
        const el = scrollerRef.current
        const maxScroll = el.scrollHeight - el.clientHeight
        if (maxScroll > 0) el.scrollTop = pingPong * maxScroll
      }
      raf = window.requestAnimationFrame(step)
    }
    raf = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(raf)
  }, [autoPlay, reduced, smoothProgress])

  const drawAt = React.useCallback(
    (tVal: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1
      const logicalW = canvas.clientWidth || canvasBox.w
      const logicalH = canvas.clientHeight || canvasBox.h
      if (canvas.width !== Math.round(logicalW * dpr) || canvas.height !== Math.round(logicalH * dpr)) {
        canvas.width = Math.round(logicalW * dpr)
        canvas.height = Math.round(logicalH * dpr)
      }

      ctx.save()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const styles = getComputedStyle(canvas)
      const accent = styles.getPropertyValue("--sdi-accent").trim() || "#c01c3c"
      const muted = styles.getPropertyValue("--sdi-muted").trim() || "#868593"
      const fg = styles.getPropertyValue("--sdi-fg").trim() || "#ededef"

      const effectiveT = reduced ? 0.5 : tVal
      const frameIdx = Math.min(total - 1, Math.max(0, Math.round(effectiveT * (total - 1))))

      if (frames?.length && loadedImagesRef.current[frameIdx]?.complete) {
        ctx.clearRect(0, 0, logicalW, logicalH)
        ctx.drawImage(loadedImagesRef.current[frameIdx], 0, 0, logicalW, logicalH)
      } else if (renderFrame) {
        renderFrame(ctx, frameIdx, total, logicalW, logicalH, accent)
      } else {
        drawHardwareSequence(ctx, effectiveT, logicalW, logicalH, accent, muted, fg)
      }
      ctx.restore()
    },
    [canvasBox.h, canvasBox.w, frames, reduced, renderFrame, total],
  )

  React.useEffect(() => {
    drawAt(smoothProgress.get())
    return smoothProgress.on("change", (v) => drawAt(v))
  }, [drawAt, smoothProgress])

  const handleScrub = (nextRatio: number) => {
    setAutoPlay(false)
    const clamped = Math.min(1, Math.max(0, nextRatio))
    smoothProgress.set(clamped)
    setProgress(clamped)
    const el = scrollerRef.current
    if (el) {
      const maxScroll = el.scrollHeight - el.clientHeight
      if (maxScroll > 0) el.scrollTop = clamped * maxScroll
    }
  }

  const displayFrame = total > 1
    ? Math.min(total, Math.max(1, Math.round((reduced ? 0.5 : progress) * (total - 1)) + 1))
    : 1

  return (
    <div className={`rg-sdi ${className}`.trim()}>
      <div
        ref={scrollerRef}
        className="rg-sdi__scroller"
        style={height !== undefined ? { height } : undefined}
        tabIndex={0}
        aria-label={`${title} scroll sequence`}
        onWheel={() => {
          if (autoPlay) setAutoPlay(false)
        }}
      >
        <div className="rg-sdi__runway" style={{ height: (height ?? 240) + 340 }}>
          <div className="rg-sdi__sticky" style={height !== undefined ? { height } : undefined}>
            <div className="rg-sdi__hud">
              <span className="rg-sdi__title">{title}</span>
              <div className="rg-sdi__hud-right">
                <button
                  type="button"
                  className="rg-sdi__play"
                  data-on={autoPlay ? "on" : undefined}
                  onClick={() => setAutoPlay((v) => !v)}
                  disabled={reduced}
                >
                  {autoPlay ? "Pause" : "Play"}
                </button>
                <span className="rg-sdi__counter">
                  Frame {String(displayFrame).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>
              </div>
            </div>

            <canvas ref={canvasRef} className="rg-sdi__canvas" />

            <div className="rg-sdi__foot">
              <span className="rg-sdi__hint">
                {reduced ? "Static keyframe" : "Scroll or scrub"}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round((reduced ? 0.5 : progress) * 100)}
                onChange={(e) => handleScrub(Number(e.target.value) / 100)}
                aria-label="Scrub sequence frame"
                className="rg-sdi__scrubber"
                disabled={reduced}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScrollDrivenImageSequence
