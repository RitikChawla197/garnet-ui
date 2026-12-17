"use client"

import * as React from "react"
import "./pixel-diffusion-reveal.css"
import { useReducedMotion } from "motion/react"

export interface PixelDiffusionRevealProps {
  /** Headline printed inside the generated media composition. */
  title?: string
  /** Optional subtitle caption inside the resolved artwork. */
  caption?: string
  /** Duration of tile diffusion dissolve in milliseconds. Defaults to 1500. */
  durationMs?: number
  className?: string
}

const COLS = 16
const ROWS = 10

/**
 * Pixel Diffusion Reveal — Ordered HiDPI noise tile curtain shimmering in
 * --accent steps and dissolving progressively into crisp generated vector media.
 */
export function PixelDiffusionReveal({
  title = "Edge Horizon",
  caption = "1024 × 640 · Diffusion step 24/24",
  durationMs = 1500,
  className = "",
}: PixelDiffusionRevealProps) {
  const reduced = Boolean(useReducedMotion())
  const [runId, setRunId] = React.useState(0)
  const [progress, setProgress] = React.useState(reduced ? 1 : 0)

  React.useEffect(() => {
    if (reduced) {
      setProgress(1)
      return
    }
    setProgress(0)
    let raf = 0
    const start = performance.now()

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs)
      setProgress(p)
      if (p < 1) {
        raf = window.requestAnimationFrame(tick)
      }
    }

    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [durationMs, reduced, runId])

  const cells = React.useMemo(() => {
    const out: { key: number; threshold: number }[] = []
    for (let i = 0; i < COLS * ROWS; i++) {
      const r = Math.floor(i / COLS)
      const c = i % COLS
      const pseudo = ((r * 37 + c * 19 + (r ^ c) * 13) % 100) / 100
      const diag = (r / ROWS + c / COLS) * 0.35
      out.push({ key: i, threshold: Math.min(0.98, 0.14 + diag * 0.55 + pseudo * 0.45) })
    }
    return out
  }, [])

  const settled = progress >= 1

  return (
    <div className={`rg-pdr ${className}`.trim()}>
      <div className="rg-pdr__head">
        <span className="rg-pdr__status">
          <span className="rg-pdr__gem" data-done={settled ? "on" : undefined} aria-hidden="true" />
          {settled ? "Resolved" : `Generating ${Math.round(progress * 100)}%`}
        </span>
        <button
          type="button"
          className="rg-pdr__replay"
          onClick={() => setRunId((n) => n + 1)}
        >
          Diffuse ↻
        </button>
      </div>

      <div className="rg-pdr__frame">
        {/* Crisp vector artwork underneath */}
        <svg viewBox="0 0 320 150" className="rg-pdr__art" aria-hidden="true">
          <defs>
            <linearGradient id="rg-pdr-sky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--pdr-accent)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <rect width="320" height="150" fill="url(#rg-pdr-sky)" />
          <circle cx="240" cy="48" r="24" fill="var(--pdr-accent)" fillOpacity="0.55" />
          <path d="M0 120 Q85 68 175 108 T320 88 L320 150 L0 150 Z" fill="rgba(255,255,255,0.08)" />
          <path d="M0 132 Q115 92 220 124 T320 112 L320 150 L0 150 Z" fill="rgba(255,255,255,0.06)" />
        </svg>

        <div className="rg-pdr__overlay-copy">
          <span className="rg-pdr__title">{title}</span>
          <span className="rg-pdr__caption">{caption}</span>
        </div>

        {/* Ordered pixel noise diffusion curtain */}
        {!settled ? (
          <div
            className="rg-pdr__grid"
            style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
            aria-hidden="true"
          >
            {cells.map((cell) => {
              const revealed = progress >= cell.threshold
              const activeEdge = !revealed && progress >= cell.threshold - 0.16
              return (
                <span
                  key={cell.key}
                  className="rg-pdr__cell"
                  data-revealed={revealed ? "on" : undefined}
                  data-edge={activeEdge ? "on" : undefined}
                />
              )
            })}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default PixelDiffusionReveal
