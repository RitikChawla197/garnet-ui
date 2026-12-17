"use client"

import * as React from "react"
import "./voice-waveform.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type VoiceState = "idle" | "listening" | "thinking" | "speaking"
export type VoiceVisualizerVariant = "wave" | "spectrum"

export interface VoiceWaveformProps {
  /** Agent/user acoustic state driving cadence, amplitude, and tone. */
  state?: VoiceState
  /** Rendering style: layered fluid harmonic splines ("wave") or 36 hairline needles + peak beads ("spectrum"). */
  variant?: VoiceVisualizerVariant
  /** Optional live Web Audio AnalyserNode for real microphone/audio FFT data. */
  analyser?: AnalyserNode | null
  /** Number of vertical filaments in spectrum mode. Defaults to 36. */
  barCount?: number
  /** Optional custom status text; falls back to state caption. */
  caption?: string
  /** Callback when switching between wave and spectrum inside the header. */
  onVariantChange?: (variant: VoiceVisualizerVariant) => void
  className?: string
}

const STATE_META: Record<VoiceState, { label: string; hint: string }> = {
  idle: { label: "Standby", hint: "Quiet" },
  listening: { label: "Listening", hint: "Input open" },
  thinking: { label: "Reasoning", hint: "Cadence" },
  speaking: { label: "Speaking", hint: "Voice stream" },
}

const SWAP = { type: "spring", duration: 0.36, bounce: 0.14 } as const
const INSTANT = { duration: 0 } as const

function speechEnvelope(u: number, t: number, state: VoiceState): number {
  const bell = Math.exp(-Math.pow((u - 0.5) * 2.25, 2) * 1.45)

  if (state === "idle") {
    const breath = 0.5 + 0.5 * Math.sin(t * 0.7)
    return 0.05 + bell * (0.04 + 0.04 * breath)
  }

  if (state === "listening") {
    const shimmer =
      0.45 +
      0.3 * Math.sin(t * 2.1 + u * 8.5) +
      0.25 * Math.cos(t * 3.4 - u * 5.2)
    return 0.06 + bell * Math.max(0.08, shimmer * 0.56)
  }

  if (state === "thinking") {
    const focus = 0.5 + 0.34 * Math.sin(t * 1.25)
    const packet = Math.exp(-Math.pow((u - focus) * 4.4, 2))
    const ripple = 0.5 + 0.5 * Math.sin(t * 3.8 + u * 12)
    return 0.06 + bell * (0.14 + packet * (0.45 + 0.28 * ripple))
  }

  // Natural multi-syllable speaking cadence with rich harmonic peaks
  const phrase = Math.max(0.55, 0.74 + 0.26 * Math.sin(t * 1.15) * Math.cos(t * 0.47))
  const syllable = 0.68 + 0.32 * Math.sin(t * 3.1 + Math.sin(t * 1.3))
  const harmonics =
    0.58 +
    0.24 * Math.sin(t * 4.8 + u * 13.0) +
    0.18 * Math.cos(t * 7.2 - u * 19.5)

  return Math.max(0.08, Math.min(1, 0.08 + bell * phrase * syllable * harmonics * 1.18))
}

/**
 * Voice & Audio Waveform Visualizer — Layered harmonic voice ribbons and
 * hairline spectrum filaments with live state morphing and Web Audio FFT support.
 */
export function VoiceWaveform({
  state = "speaking",
  variant: controlledVariant,
  analyser = null,
  barCount = 36,
  caption,
  onVariantChange,
  className = "",
}: VoiceWaveformProps) {
  const reduced = Boolean(useReducedMotion())
  const [internalVariant, setInternalVariant] = React.useState<VoiceVisualizerVariant>("wave")
  const activeVariant = controlledVariant ?? internalVariant

  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const ringOuterRef = React.useRef<HTMLSpanElement>(null)
  const ringMidRef = React.useRef<HTMLSpanElement>(null)
  const orbRef = React.useRef<HTMLSpanElement>(null)

  const stateRef = React.useRef(state)
  const variantRef = React.useRef(activeVariant)
  const analyserRef = React.useRef(analyser)
  stateRef.current = state
  variantRef.current = activeVariant
  analyserRef.current = analyser

  const switchVariant = (v: VoiceVisualizerVariant) => {
    if (controlledVariant === undefined) setInternalVariant(v)
    onVariantChange?.(v)
  }

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const samples = Math.max(16, barCount)
    const smooth = new Float32Array(samples)
    const peaks = new Float32Array(samples)
    smooth.fill(0.12)
    peaks.fill(0.14)

    let smoothEnergy = 0.2
    let fftBuf: Uint8Array<ArrayBuffer> | null = null

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = Math.max(200, Math.round(rect.width))
      h = Math.max(64, Math.round(rect.height))
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null
    ro?.observe(canvas)

    const renderFrame = (now: number) => {
      const curState = stateRef.current
      const curVariant = variantRef.current
      const curAnalyser = analyserRef.current
      const t = now * 0.0022

      const cs = getComputedStyle(root)
      const tone = cs.getPropertyValue("--vaw-tone").trim() || "#c01c3c"
      const baseLine = cs.getPropertyValue("--vaw-line").trim() || "rgba(255,255,255,0.1)"

      let energySum = 0

      if (curAnalyser) {
        if (!fftBuf || fftBuf.length !== curAnalyser.frequencyBinCount) {
          fftBuf = new Uint8Array(new ArrayBuffer(curAnalyser.frequencyBinCount))
        }
        curAnalyser.getByteFrequencyData(fftBuf)
        for (let i = 0; i < samples; i++) {
          const bin = Math.min(fftBuf.length - 1, Math.floor((i / samples) * fftBuf.length * 0.65))
          const target = Math.max(0.05, fftBuf[bin] / 255)
          smooth[i] += (target - smooth[i]) * (reduced ? 1 : 0.26)
          peaks[i] = Math.max(smooth[i], peaks[i] - 0.008)
          energySum += smooth[i]
        }
      } else {
        const freezeT = 4.2
        for (let i = 0; i < samples; i++) {
          const u = i / Math.max(1, samples - 1)
          const target = speechEnvelope(u, reduced ? freezeT : t, curState)
          smooth[i] += (target - smooth[i]) * (reduced ? 1 : 0.16)
          if (smooth[i] > peaks[i]) peaks[i] = smooth[i]
          else peaks[i] += (smooth[i] - peaks[i]) * 0.045
          energySum += smooth[i]
        }
      }

      const avg = energySum / samples
      smoothEnergy += (avg - smoothEnergy) * (reduced ? 1 : 0.18)

      if (orbRef.current) {
        orbRef.current.style.transform = `scale(${(0.88 + smoothEnergy * 0.55).toFixed(3)})`
      }
      if (ringMidRef.current) {
        ringMidRef.current.style.transform = `scale(${(0.95 + smoothEnergy * 0.35).toFixed(3)})`
        ringMidRef.current.style.opacity = `${Math.min(0.85, 0.24 + smoothEnergy * 0.7).toFixed(2)}`
      }
      if (ringOuterRef.current) {
        ringOuterRef.current.style.transform = `scale(${(0.92 + smoothEnergy * 0.52).toFixed(3)})`
        ringOuterRef.current.style.opacity = `${Math.min(0.55, 0.08 + smoothEnergy * 0.55).toFixed(2)}`
      }

      ctx.clearRect(0, 0, w, h)
      const midY = h / 2

      // Quiet 1px baseline thread
      ctx.beginPath()
      ctx.moveTo(0, midY)
      ctx.lineTo(w, midY)
      ctx.strokeStyle = baseLine
      ctx.lineWidth = 1
      ctx.stroke()

      if (curVariant === "wave") {
        const layers = [
          { amp: 1.0, phase: 0, width: 1.8, alpha: 0.96, freq: 1.0 },
          { amp: 0.68, phase: 1.4, width: 1.25, alpha: 0.45, freq: 1.35 },
          { amp: 0.44, phase: 2.7, width: 1.0, alpha: 0.22, freq: 1.8 },
        ]

        const steps = 64
        const speed = reduced ? 4.2 : t * (curState === "idle" ? 0.55 : curState === "speaking" ? 1.85 : 1.25)

        layers.forEach((layer, lIdx) => {
          ctx.beginPath()
          for (let s = 0; s <= steps; s++) {
            const u = s / steps
            const px = u * w
            const sIdx = Math.min(samples - 1, u * (samples - 1))
            const lo = Math.floor(sIdx)
            const hi = Math.min(samples - 1, lo + 1)
            const env = smooth[lo] + (smooth[hi] - smooth[lo]) * (sIdx - lo)
            const fade = Math.sin(Math.PI * u)
            const carrier = Math.sin(u * Math.PI * 5 * layer.freq - speed + layer.phase)
            const y = midY + carrier * fade * env * (h * 0.42) * layer.amp
            if (s === 0) ctx.moveTo(px, y)
            else ctx.lineTo(px, y)
          }

          ctx.strokeStyle = tone
          ctx.globalAlpha = layer.alpha
          ctx.lineWidth = layer.width
          ctx.lineCap = "round"
          ctx.lineJoin = "round"
          if (lIdx === 0) {
            ctx.shadowColor = tone
            ctx.shadowBlur = 10
          } else {
            ctx.shadowBlur = 0
          }
          ctx.stroke()

          // Mirrored subtle lower harmonic ribbon for layer 0
          if (lIdx === 0) {
            ctx.beginPath()
            for (let s = 0; s <= steps; s++) {
              const u = s / steps
              const px = u * w
              const sIdx = Math.min(samples - 1, u * (samples - 1))
              const lo = Math.floor(sIdx)
              const hi = Math.min(samples - 1, lo + 1)
              const env = smooth[lo] + (smooth[hi] - smooth[lo]) * (sIdx - lo)
              const fade = Math.sin(Math.PI * u)
              const carrier = Math.sin(u * Math.PI * 5 * layer.freq - speed + Math.PI)
              const y = midY + carrier * fade * env * (h * 0.32)
              if (s === 0) ctx.moveTo(px, y)
              else ctx.lineTo(px, y)
            }
            ctx.globalAlpha = 0.28
            ctx.lineWidth = 1.15
            ctx.shadowBlur = 0
            ctx.stroke()
          }
        })
        ctx.globalAlpha = 1
        ctx.shadowBlur = 0
      } else {
        // High-resolution hairline filament needles + trailing peak-hold dots
        const gap = w / (samples + 1)
        const needleW = 1.75

        for (let i = 0; i < samples; i++) {
          const u = i / Math.max(1, samples - 1)
          const edgeFade = 0.25 + 0.75 * Math.sin(Math.PI * u)
          const x = (i + 1) * gap
          const mag = smooth[i]
          const halfH = Math.max(2.5, mag * (h * 0.42))

          ctx.fillStyle = tone
          ctx.globalAlpha = (0.35 + mag * 0.65) * edgeFade
          ctx.beginPath()
          ctx.roundRect(x - needleW / 2, midY - halfH, needleW, halfH * 2, 2)
          ctx.fill()

          // Tiny floating phosphor peak cap above upper tip
          const peakHalf = peaks[i] * (h * 0.42) + 3.5
          ctx.globalAlpha = Math.min(0.85, (0.32 + mag * 0.6) * edgeFade)
          ctx.beginPath()
          ctx.arc(x, midY - peakHalf, 1.15, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }

      if (!reduced) {
        raf = window.requestAnimationFrame(renderFrame)
      }
    }

    raf = window.requestAnimationFrame(renderFrame)
    return () => {
      window.cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [barCount, reduced])

  const meta = STATE_META[state]

  return (
    <div ref={rootRef} className={`rg-vaw ${className}`.trim()} data-state={state}>
      <div className="rg-vaw__top">
        <div className="rg-vaw__orb-wrap" aria-hidden="true">
          <span ref={ringOuterRef} className="rg-vaw__orb-ring rg-vaw__orb-ring--outer" />
          <span ref={ringMidRef} className="rg-vaw__orb-ring rg-vaw__orb-ring--mid" />
          <span ref={orbRef} className="rg-vaw__orb" />
        </div>

        <div className="rg-vaw__meta">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={state}
              className="rg-vaw__label"
              initial={reduced ? undefined : { opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SWAP}
            >
              {meta.label}
            </motion.span>
          </AnimatePresence>
          <span className="rg-vaw__hint">{analyser ? "Live FFT" : caption ?? meta.hint}</span>
        </div>

        <div className="rg-vaw__modes" role="group" aria-label="Waveform visualization mode">
          {(["wave", "spectrum"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className="rg-vaw__mode"
              data-active={activeVariant === v ? "on" : undefined}
              onClick={() => switchVariant(v)}
            >
              {v === "wave" ? "Wave" : "Needles"}
            </button>
          ))}
        </div>
      </div>

      <div className="rg-vaw__stage">
        <canvas ref={canvasRef} className="rg-vaw__canvas" aria-hidden="true" />
      </div>
    </div>
  )
}

export default VoiceWaveform
