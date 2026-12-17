"use client"

import * as React from "react"
import "./text-distortion-studio.css"
import { useReducedMotion } from "motion/react"

export type DistortionPreset = "wave" | "warp" | "squish" | "pixel"

export interface TextDistortionStudioProps {
  /** Headline rendered across interactive distortion glyphs. */
  text?: string
  /** Distortion preset (`wave`, `warp`, `squish`, `pixel`). */
  preset?: DistortionPreset
  /** Multiplier for displacement & kinetic stretch (0.4 .. 2). */
  intensity?: number
  className?: string
}

const PRESETS: { id: DistortionPreset; label: string }[] = [
  { id: "wave", label: "Wave" },
  { id: "warp", label: "Warp" },
  { id: "squish", label: "Squish" },
  { id: "pixel", label: "Pixel" },
]

/**
 * Text Distortion Studio — Pointer-reactive per-character kinetic wave, squish,
 * and SVG displacement studio for expressive headlines and hero marks.
 */
export function TextDistortionStudio({
  text = "GARNET MOTION",
  preset: controlledPreset,
  intensity: controlledIntensity,
  className = "",
}: TextDistortionStudioProps) {
  const reduced = Boolean(useReducedMotion())
  const uid = React.useId().replace(/[^\w-]/g, "")
  const [internalPreset, setInternalPreset] = React.useState<DistortionPreset>("wave")
  const [strong, setStrong] = React.useState(false)
  const [pointer, setPointer] = React.useState<{ x: number; active: boolean }>({ x: 0.5, active: false })
  const stageRef = React.useRef<HTMLDivElement>(null)
  const turbRef = React.useRef<SVGFETurbulenceElement>(null)
  const dispRef = React.useRef<SVGFEDisplacementMapElement>(null)

  const preset = controlledPreset ?? internalPreset
  const intensity = controlledIntensity ?? (strong ? 1.55 : 0.9)

  React.useEffect(() => {
    if (reduced || preset !== "warp") return
    let raf = 0
    const tick = (t: number) => {
      if (turbRef.current && dispRef.current) {
        const bf = 0.018 + Math.sin(t * 0.0022) * 0.005
        turbRef.current.setAttribute("baseFrequency", `${bf.toFixed(4)} ${(bf * 1.4).toFixed(4)}`)
        const scale = (pointer.active ? 16 : 6) * intensity
        dispRef.current.setAttribute("scale", scale.toFixed(1))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [preset, intensity, pointer.active, reduced])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)))
    setPointer({ x, active: true })
  }

  const chars = React.useMemo(() => text.split(""), [text])

  return (
    <div className={`rg-tds ${className}`.trim()}>
      <div
        ref={stageRef}
        className="rg-tds__stage"
        data-preset={preset}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerMove}
        onPointerLeave={() => setPointer({ x: 0.5, active: false })}
      >
        <svg className="rg-tds__svg-defs" width="0" height="0" aria-hidden="true">
          <filter id={`${uid}-warp`}>
            <feTurbulence
              ref={turbRef}
              type="turbulence"
              baseFrequency="0.018 0.025"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale={reduced ? 0 : 8 * intensity}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>

        <div
          className="rg-tds__word"
          style={
            preset === "warp" && !reduced
              ? { filter: `url(#${uid}-warp)` }
              : preset === "pixel" && !reduced && pointer.active
                ? { filter: `blur(${(0.9 * intensity).toFixed(2)}px) contrast(1.9)` }
                : undefined
          }
          aria-label={text}
        >
          {chars.map((ch, idx) => {
            const norm = chars.length > 1 ? idx / (chars.length - 1) : 0.5
            const dist = Math.abs(norm - pointer.x)
            const prox = Math.max(0, 1 - dist * 3.4)
            let transform = "none"
            let color: string | undefined

            if (!reduced && (pointer.active || preset === "wave")) {
              const factor = pointer.active ? prox : Math.sin(norm * Math.PI) * 0.35
              if (preset === "wave") {
                const dy = -factor * 11 * intensity
                const rot = (norm - pointer.x) * factor * 16 * intensity
                transform = `translateY(${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`
              } else if (preset === "squish") {
                const sx = 1 + factor * 0.42 * intensity
                const sy = 1 - factor * 0.28 * intensity
                transform = `scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`
              } else if (preset === "pixel") {
                const stepY = Math.round(factor * 6 * intensity) * 2
                transform = `translateY(${-stepY}px)`
              }
              if (pointer.active && prox > 0.45) {
                color = "var(--tds-accent)"
              }
            }

            return (
              <span
                key={`${idx}-${ch}`}
                className="rg-tds__char"
                style={{ transform, color }}
                aria-hidden="true"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            )
          })}
        </div>

        <span className="rg-tds__hint">
          {reduced
            ? "Reduced motion · static typography"
            : `Move pointer across type · ${preset}`}
        </span>
      </div>

      {controlledPreset === undefined || controlledIntensity === undefined ? (
        <div className="rg-tds__controls">
          {controlledPreset === undefined
            ? PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-active={preset === p.id ? "on" : undefined}
                  onClick={() => setInternalPreset(p.id)}
                >
                  {p.label}
                </button>
              ))
            : null}
          {controlledIntensity === undefined ? (
            <button
              type="button"
              data-active={strong ? "on" : undefined}
              onClick={() => setStrong((s) => !s)}
            >
              {strong ? "Strong" : "Soft"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default TextDistortionStudio
