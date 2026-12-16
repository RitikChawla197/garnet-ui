"use client"

import * as React from "react"
import "./animated-globe.css"
import createGlobe, { type Arc, type Globe as CobeInstance, type Marker } from "cobe"
import { useReducedMotion } from "motion/react"

export interface GlobeMarker {
  id: string
  label: string
  lat: number
  lng: number
}

export interface AnimatedGlobeProps {
  /** Location markers rendered on the globe surface. */
  markers?: GlobeMarker[]
  /** Optional marker id to rotate toward and connect arcs from. */
  focusId?: string
  /** Auto-rotate continuously when idle. Defaults to true. */
  autoRotate?: boolean
  /** Auto-rotation radians per frame. Defaults to 0.004. */
  autoRotateSpeed?: number
  /** WebGL world map dot density. Defaults to 16000. */
  mapSamples?: number
  /** Render great-circle arcs from the focused marker to peers. Defaults to true. */
  showArcs?: boolean
  className?: string
}

const DEFAULT_MARKERS: GlobeMarker[] = [
  { id: "sfo", label: "San Francisco", lat: 37.77, lng: -122.41 },
  { id: "iad", label: "Virginia", lat: 38.95, lng: -77.45 },
  { id: "lhr", label: "London", lat: 51.51, lng: -0.13 },
  { id: "fra", label: "Frankfurt", lat: 50.11, lng: 8.68 },
  { id: "sin", label: "Singapore", lat: 1.35, lng: 103.82 },
  { id: "tyo", label: "Tokyo", lat: 35.68, lng: 139.69 },
]

function parseRgbToUnit(cssColor: string, fallback: [number, number, number]): [number, number, number] {
  if (typeof document === "undefined") return fallback
  const probe = document.createElement("span")
  probe.style.color = cssColor
  probe.style.display = "none"
  document.body.appendChild(probe)
  const resolved = getComputedStyle(probe).color
  probe.remove()
  const match = resolved.match(/\d+(\.\d+)?/g)
  if (!match || match.length < 3) return fallback
  return [
    Math.min(1, Number(match[0]) / 255),
    Math.min(1, Number(match[1]) / 255),
    Math.min(1, Number(match[2]) / 255),
  ]
}

function readGlobeTheme(el: HTMLElement) {
  const inDarkStage = Boolean(el.closest(".dark, .bento__stage, .card__stage"))
  const isLight = !inDarkStage && document.documentElement.classList.contains("light")
  const accentCss = getComputedStyle(el).getPropertyValue("--glb-accent").trim() || "#c01c3c"
  const accent = parseRgbToUnit(accentCss, [0.75, 0.11, 0.24])

  if (isLight) {
    return {
      dark: 0,
      diffuse: 1.2,
      mapBrightness: 2.2,
      baseColor: [0.96, 0.96, 0.98] as [number, number, number],
      glowColor: [0.9, 0.9, 0.94] as [number, number, number],
      markerColor: accent,
      arcColor: accent,
      mutedMarker: [0.35, 0.35, 0.42] as [number, number, number],
    }
  }

  return {
    dark: 1,
    diffuse: 1.2,
    mapBrightness: 6,
    baseColor: [0.24, 0.24, 0.28] as [number, number, number],
    glowColor: [
      0.16 + accent[0] * 0.2,
      0.16 + accent[1] * 0.2,
      0.2 + accent[2] * 0.2,
    ] as [number, number, number],
    markerColor: accent,
    arcColor: accent,
    mutedMarker: [0.86, 0.86, 0.92] as [number, number, number],
  }
}

/**
 * Animated Globe — Borderless 3D WebGL dotted globe powered by Cobe with
 * drag inertia, theme-reactive continent dots, beacons, and great-circle arcs.
 */
export function AnimatedGlobe({
  markers = DEFAULT_MARKERS,
  focusId,
  autoRotate = true,
  autoRotateSpeed = 0.004,
  mapSamples = 16000,
  showArcs = true,
  className = "",
}: AnimatedGlobeProps) {
  const reduced = Boolean(useReducedMotion())
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [dragging, setDragging] = React.useState(false)

  const activeId = focusId ?? markers[0]?.id ?? ""

  const stateRef = React.useRef({
    phi: -Math.PI / 2 - ((markers[0]?.lng ?? -100) * Math.PI) / 180,
    theta: 0.26,
    targetPhi: null as number | null,
    targetTheta: null as number | null,
    velPhi: 0,
    velTheta: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    phase: 0,
    size: 320,
    activeId,
    autoRotate,
    autoRotateSpeed,
    showArcs,
  })

  stateRef.current.activeId = activeId
  stateRef.current.autoRotate = autoRotate
  stateRef.current.autoRotateSpeed = autoRotateSpeed
  stateRef.current.showArcs = showArcs

  // Smoothly rotate camera when focusId changes
  React.useEffect(() => {
    if (!focusId) return
    const target = markers.find((m) => m.id === focusId)
    if (!target) return
    stateRef.current.targetPhi = -Math.PI / 2 - (target.lng * Math.PI) / 180
    stateRef.current.targetTheta = Math.max(
      -0.58,
      Math.min(0.58, ((target.lat * Math.PI) / 180) * 0.65),
    )
    stateRef.current.velPhi = 0
    stateRef.current.velTheta = 0
  }, [focusId, markers])

  React.useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return

    const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1
    const measure = () => {
      const side = Math.max(120, Math.min(host.clientWidth || 320, host.clientHeight || 320))
      stateRef.current.size = side
    }
    measure()

    let theme = readGlobeTheme(host)

    const buildMarkers = (): Marker[] => {
      const curActive = stateRef.current.activeId
      return markers.map((m) => ({
        location: [m.lat, m.lng],
        size: m.id === curActive ? 0.08 : 0.045,
        color: m.id === curActive ? theme.markerColor : theme.mutedMarker,
        id: m.id,
      }))
    }

    const buildArcs = (phase: number): Arc[] => {
      if (!stateRef.current.showArcs) return []
      const curActive = stateRef.current.activeId
      const origin = markers.find((m) => m.id === curActive) ?? markers[0]
      if (!origin) return []
      return markers
        .filter((m) => m.id !== origin.id)
        .map((dest, idx) => {
          const t = reduced ? 1 : (phase + idx * 0.2) % 1
          return {
            from: [origin.lat, origin.lng],
            to: [dest.lat, dest.lng],
            color: theme.arcColor,
            progress: reduced ? [0, 1] : [Math.max(0, t - 0.42), Math.min(1, t + 0.06)],
          }
        })
    }

    const globe: CobeInstance = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: stateRef.current.size,
      height: stateRef.current.size,
      phi: stateRef.current.phi,
      theta: stateRef.current.theta,
      dark: theme.dark,
      diffuse: theme.diffuse,
      mapSamples,
      mapBrightness: theme.mapBrightness,
      baseColor: theme.baseColor,
      markerColor: theme.markerColor,
      glowColor: theme.glowColor,
      arcColor: theme.arcColor,
      arcWidth: 0.75,
      arcHeight: 0.22,
      markerElevation: 0.03,
      markers: buildMarkers(),
      arcs: buildArcs(0),
    })

    const ro = new ResizeObserver(() => {
      measure()
      globe.update({
        width: stateRef.current.size,
        height: stateRef.current.size,
      })
    })
    ro.observe(host)

    const mo = new MutationObserver(() => {
      theme = readGlobeTheme(host)
      globe.update({
        dark: theme.dark,
        diffuse: theme.diffuse,
        mapBrightness: theme.mapBrightness,
        baseColor: theme.baseColor,
        glowColor: theme.glowColor,
        markerColor: theme.markerColor,
        arcColor: theme.arcColor,
        markers: buildMarkers(),
      })
    })
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    })

    let rafId = 0
    const tick = () => {
      const s = stateRef.current
      if (!reduced) {
        s.phase = (s.phase + 0.008) % 1
        if (!s.isDragging) {
          if (s.targetPhi !== null && s.targetTheta !== null) {
            const diffPhi = Math.atan2(
              Math.sin(s.targetPhi - s.phi),
              Math.cos(s.targetPhi - s.phi),
            )
            const diffTheta = s.targetTheta - s.theta
            s.phi += diffPhi * 0.09
            s.theta += diffTheta * 0.09
            if (Math.abs(diffPhi) < 0.008 && Math.abs(diffTheta) < 0.008) {
              s.targetPhi = null
              s.targetTheta = null
            }
          } else {
            s.phi += s.velPhi
            s.theta = Math.max(-0.68, Math.min(0.68, s.theta + s.velTheta))
            s.velPhi *= 0.94
            s.velTheta *= 0.92
            if (s.autoRotate && Math.abs(s.velPhi) < 0.001) {
              s.phi += s.autoRotateSpeed
            }
          }
        }
      }

      globe.update({
        phi: s.phi,
        theta: s.theta,
        markers: buildMarkers(),
        arcs: buildArcs(s.phase),
      })

      if (!reduced) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    if (!reduced) {
      rafId = window.requestAnimationFrame(tick)
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      ro.disconnect()
      mo.disconnect()
      globe.destroy()
    }
  }, [markers, mapSamples, reduced])

  return (
    <div
      ref={hostRef}
      className={`rg-glb ${className}`.trim()}
      data-dragging={dragging ? "on" : undefined}
      onPointerDown={(e) => {
        stateRef.current.isDragging = true
        stateRef.current.targetPhi = null
        stateRef.current.targetTheta = null
        stateRef.current.lastX = e.clientX
        stateRef.current.lastY = e.clientY
        setDragging(true)
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!stateRef.current.isDragging) return
        const dx = e.clientX - stateRef.current.lastX
        const dy = e.clientY - stateRef.current.lastY
        stateRef.current.lastX = e.clientX
        stateRef.current.lastY = e.clientY
        stateRef.current.phi += dx * 0.0085
        stateRef.current.theta = Math.max(-0.68, Math.min(0.68, stateRef.current.theta + dy * 0.0065))
        stateRef.current.velPhi = dx * 0.004
        stateRef.current.velTheta = dy * 0.003
      }}
      onPointerUp={() => {
        stateRef.current.isDragging = false
        setDragging(false)
      }}
      onPointerCancel={() => {
        stateRef.current.isDragging = false
        setDragging(false)
      }}
    >
      <canvas
        ref={canvasRef}
        className="rg-glb__canvas"
        role="img"
        aria-label="Interactive 3D dotted world globe. Drag to rotate."
      />
    </div>
  )
}

export default AnimatedGlobe
