"use client"

import * as React from "react"
import "./scroll-driven-image-sequence.css"
import { useReducedMotion, useScroll } from "motion/react"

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

function drawDefaultSequenceFrame(
  ctx: CanvasRenderingContext2D,
  frameIndex: number,
  totalFrames: number,
  width: number,
  height: number,
  accent: string,
) {
  const t = totalFrames > 1 ? frameIndex / (totalFrames - 1) : 0
  ctx.clearRect(0, 0, width, height)

  const cx = width / 2
  const cy = height / 2
  const angle = t * Math.PI * 1.4

  // Subtle ambient radial glow
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(width, height) * 0.55)
  glow.addColorStop(0, `${accent}36`)
  glow.addColorStop(1, "transparent")
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  // Stacked rotating geometric layers simulating hardware explode on scroll
  const count = 4
  for (let i = 0; i < count; i += 1) {
    const spread = (i - (count - 1) / 2) * (10 + t * 22)
    const rx = 64 - i * 5
    const ry = 26 - i * 2
    ctx.save()
    ctx.translate(cx, cy + spread * 0.65)
    ctx.rotate(Math.sin(angle + i * 0.35) * 0.22)
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    ctx.fillStyle = i === count - 1 ? `${accent}2b` : "rgba(134, 133, 147, 0.14)"
    ctx.fill()
    ctx.lineWidth = i === count - 1 ? 1.8 : 1.1
    ctx.strokeStyle = i === count - 1 ? accent : "rgba(134, 133, 147, 0.45)"
    ctx.stroke()
    ctx.restore()
  }

  // Orbiting specular bead
  const bx = cx + Math.cos(angle * 1.5) * 78
  const by = cy + Math.sin(angle * 1.5) * 32
  ctx.beginPath()
  ctx.arc(bx, by, 4.2, 0, Math.PI * 2)
  ctx.fillStyle = accent
  ctx.fill()
}

/**
 * Scroll-Driven Image Sequence — Scrubs preloaded image frames (or procedural
 * canvas geometry) directly against scroll progress with a reduced-motion fallback.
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
  const [frame, setFrame] = React.useState(0)

  const { scrollYProgress } = useScroll(
    height !== undefined ? { container: scrollerRef } : undefined,
  )

  // Preload image frames if provided
  React.useEffect(() => {
    if (!frames?.length) {
      loadedImagesRef.current = []
      return
    }
    const imgs = frames.map((src) => {
      const img = new Image()
      img.src = src
      return img
    })
    loadedImagesRef.current = imgs
  }, [frames])

  // Draw current frame to HiDPI canvas
  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1
    const logicalW = canvas.clientWidth || 320
    const logicalH = canvas.clientHeight || 128
    if (canvas.width !== Math.round(logicalW * dpr) || canvas.height !== Math.round(logicalH * dpr)) {
      canvas.width = Math.round(logicalW * dpr)
      canvas.height = Math.round(logicalH * dpr)
    }

    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const accent =
      getComputedStyle(canvas).getPropertyValue("--sdi-accent").trim() || "#c01c3c"

    const activeIdx = reduced ? Math.floor((total - 1) / 2) : frame

    if (frames?.length && loadedImagesRef.current[activeIdx]?.complete) {
      ctx.clearRect(0, 0, logicalW, logicalH)
      ctx.drawImage(loadedImagesRef.current[activeIdx], 0, 0, logicalW, logicalH)
    } else if (renderFrame) {
      renderFrame(ctx, activeIdx, total, logicalW, logicalH, accent)
    } else {
      drawDefaultSequenceFrame(ctx, activeIdx, total, logicalW, logicalH, accent)
    }

    ctx.restore()
  }, [frame, total, frames, renderFrame, reduced])

  React.useEffect(() => {
    if (reduced) return
    return scrollYProgress.on("change", (v) => {
      const idx = Math.min(total - 1, Math.max(0, Math.round(v * (total - 1))))
      setFrame(idx)
    })
  }, [scrollYProgress, total, reduced])

  const progressPct = total > 1 ? Math.round((frame / (total - 1)) * 100) : 0

  return (
    <div className={`rg-sdi ${className}`.trim()}>
      <div
        ref={scrollerRef}
        className="rg-sdi__scroller"
        style={height !== undefined ? { height } : undefined}
        tabIndex={0}
        aria-label={`${title} scroll sequence`}
      >
        <div className="rg-sdi__runway" style={{ height: (height ?? 240) + 320 }}>
          <div className="rg-sdi__sticky" style={height !== undefined ? { height } : undefined}>
            <div className="rg-sdi__hud">
              <span className="rg-sdi__title">{title}</span>
              <span className="rg-sdi__counter">
                Frame {String((reduced ? Math.floor((total - 1) / 2) : frame) + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>
            </div>

            <canvas ref={canvasRef} className="rg-sdi__canvas" />

            <div className="rg-sdi__foot">
              <span className="rg-sdi__hint">
                {reduced ? "Static keyframe (reduced motion)" : "Scroll vertically to scrub frames"}
              </span>
              <div className="rg-sdi__rail" aria-hidden="true">
                <span className="rg-sdi__fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScrollDrivenImageSequence
