"use client"

import * as React from "react"
import "./wave-illustration.css"

export type WaveScene = "pond" | "weave" | "rings" | "bars"
export type WavePlay = "loop" | "inView" | "hover"

export interface WaveIllustrationProps {
  scene?: WaveScene
  play?: WavePlay
  size?: number
  label?: string
  className?: string
}

/**
 * A field answers where the cursor is. A wave answers where it has been.
 * Moving the pointer drops ripples, each one a front that travels outward
 * at a fixed speed and decays with age and distance; a tile is disturbed
 * when a front reaches it, not when the cursor is near it. Several ripples
 * are alive at once and they add together, which is what makes dragging
 * across one of these look like water rather than like a spotlight.
 */
const SPEED = 96
const FRONT = 23
const LIFE = 1.55
/**
 * Quiet time between ambient ripples when play="loop". The loop parks in
 * between, so ambient life costs its duty cycle rather than a frame every
 * frame - which is what made the old permanent shimmer unaffordable.
 */
const REST_MS = 4200
const REACH = 112
const SPAWN_GAP = 9
const MAX_RIPPLES = 8
const PUSH = 4.5
const GROW = 1.1
const K = 0.16
const DAMP = 0.76

interface Node {
  x: number
  y: number
}

/**
 * Trig results go straight into cx/cy attributes, and Math.cos and
 * Math.sin are implementation-defined in ECMAScript - Node and the
 * browser may disagree in the last ulp. React then serialises the two
 * doubles differently and the tree fails to hydrate. Three decimals is
 * far finer than a 120-unit viewBox can show, and it is identical
 * everywhere.
 */
const q = (v: number) => Math.round(v * 1000) / 1000

function buildLattice(scene: WaveScene, step: number): Node[] {
  const out: Node[] = []
  if (scene === "rings") {
    out.push({ x: 60, y: 60 })
    const rings = Math.max(4, Math.round(52 / step))
    for (let r = 1; r <= rings; r++) {
      const rad = (r / rings) * 52
      const n = Math.max(6, Math.round((2 * Math.PI * rad) / step))
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        out.push({ x: q(60 + Math.cos(a) * rad), y: q(60 + Math.sin(a) * rad) })
      }
    }
    return out
  }
  let row = 0
  for (let y = 10; y <= 110; y += step) {
    /* Odd rows shift half a step, which breaks the square grid's vertical
       seams and lets a front read as a curve instead of a staircase. */
    const shift = scene === "weave" && row % 2 === 1 ? step / 2 : 0
    /* Quantised too. Accumulating x += step is deterministic, so it is
       not a hydration risk, but it serialises as 34.599999999999994 -
       seventeen characters per coordinate, twice per node, in every
       lattice on the page. */
    for (let x = 10 + shift; x <= 110; x += step) out.push({ x: q(x), y: q(y) })
    row++
  }
  return out
}

export function WaveIllustration({
  scene = "pond",
  play = "loop",
  size = 120,
  label,
  className,
}: WaveIllustrationProps) {
  const step = size < 150 ? 8.2 : 6.4
  const nodes = React.useMemo(() => buildLattice(scene, step), [scene, step])

  const svgRef = React.useRef<SVGSVGElement | null>(null)
  const els = React.useRef<(SVGGraphicsElement | null)[]>([])
  const ripples = React.useRef<{ x: number; y: number; t0: number }[]>([])
  const lastSpawn = React.useRef({ x: -999, y: -999 })
  const wake = React.useRef<() => void>(() => {})
  const wantIntro = React.useRef(play !== "hover")
  const wantLoop = React.useRef(play === "loop")

  React.useEffect(() => {
    wantIntro.current = play !== "hover"
    wantLoop.current = play === "loop"
  }, [play])

  React.useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const parse = (c: string): [number, number, number] => {
      const srgb = c.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i)
      if (srgb) return [+srgb[1] * 255, +srgb[2] * 255, +srgb[3] * 255]
      const rgb = c.match(/(-?[\d.]+)[,\s]+(-?[\d.]+)[,\s]+(-?[\d.]+)/)
      return rgb ? [+rgb[1], +rgb[2], +rgb[3]] : [190, 18, 60]
    }
    /* A custom property reads back as its own text, not as a colour, so the
       mix is resolved by assigning it to `color` and reading that instead. */
    const tone = (name: string): [number, number, number] => {
      const prev = svg.style.color
      svg.style.color = `var(${name})`
      const value = getComputedStyle(svg).color
      svg.style.color = prev
      return parse(value)
    }

    const state = nodes.map(() => ({ x: 0, y: 0, k: 0, vx: 0, vy: 0, vk: 0 }))
    const shade = new Int8Array(nodes.length).fill(-1)
    const last = new Int32Array(nodes.length * 3)

    const STEPS = 20
    let lut: string[] = []
    const buildLut = () => {
      const a = tone("--rg-wv-rest")
      const b = tone("--rg-wv-hot")
      lut = Array.from({ length: STEPS }, (_, i) => {
        const m = i / (STEPS - 1)
        const mix = (j: number) => Math.round(a[j] + (b[j] - a[j]) * m)
        return `rgb(${mix(0)},${mix(1)},${mix(2)})`
      })
      shade.fill(-1)
    }
    buildLut()

    /* Seeded with the at-rest values, not a sentinel.
       The rects are painted by CSS when nothing has moved, and that
       colour IS lut[0], while an untouched tile's transform is the
       identity. Starting these caches at MAX_INT made the very first
       frame write a transform and a fill for every tile - styles that
       changed nothing, but still created an inline style attribute on
       each node and forced a full style recalculation at mount. */
    shade.fill(0)
    const mo = new MutationObserver(buildLut)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })

    let raf = 0
    let visible = true
    const EPS = 0.0015

    const frame = (now: number) => {
      const live = ripples.current
      /* Drop ripples that have decayed, so the inner loop never walks them. */
      for (let i = live.length - 1; i >= 0; i--) {
        if ((now - live[i].t0) / 1000 > LIFE) live.splice(i, 1)
      }

      let busy = live.length > 0
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const s = state[i]
        let amp = 0
        let ox = 0
        let oy = 0

        for (let j = 0; j < live.length; j++) {
          const r = live[j]
          const age = (now - r.t0) / 1000
          const dx = n.x - r.x
          const dy = n.y - r.y
          const d = Math.hypot(dx, dy)
          if (d > REACH) continue
          const off = d - age * SPEED
          if (off > FRONT || off < -FRONT) continue
          /* Cosine lobe: full at the front, zero at the edges of the band,
             so a ripple has a crest rather than a hard rim. */
          const lobe = Math.cos(((off / FRONT) * Math.PI) / 2)
          const a = lobe * lobe * (1 - age / LIFE) * (1 - d / REACH)
          if (a <= 0) continue
          amp += a
          const inv = d > 0.001 ? 1 / d : 0
          ox += dx * inv * a
          oy += dy * inv * a
        }

        if (amp > 1) amp = 1
        const tx = ox * PUSH
        const ty = oy * PUSH

        s.vx = (s.vx + (tx - s.x) * K) * DAMP
        s.vy = (s.vy + (ty - s.y) * K) * DAMP
        s.vk = (s.vk + (amp - s.k) * K) * DAMP
        s.x += s.vx
        s.y += s.vy
        s.k += s.vk

        if (
          !busy &&
          (Math.abs(s.vx) > EPS || Math.abs(s.vy) > EPS || Math.abs(s.vk) > EPS ||
            Math.abs(s.x) > EPS || Math.abs(s.y) > EPS || Math.abs(s.k) > EPS)
        ) {
          busy = true
        }

        const el = els.current[i]
        if (!el) continue
        const qx = Math.round(s.x * 50)
        const qy = Math.round(s.y * 50)
        const qk = Math.round(s.k * 200)
        const b = i * 3
        if (last[b] !== qx || last[b + 1] !== qy || last[b + 2] !== qk) {
          el.style.transform = `translate(${(qx / 50).toFixed(2)}px, ${(qy / 50).toFixed(2)}px) scale(${(1 + (qk / 200) * GROW).toFixed(3)})`
          last[b] = qx
          last[b + 1] = qy
          last[b + 2] = qk
        }
        const idx = Math.max(0, Math.min(STEPS - 1, Math.round(s.k * (STEPS - 1))))
        if (shade[i] !== idx) {
          el.style.fill = lut[idx]
          shade[i] = idx
        }
      }

      /* Nothing alive and nothing still settling: stop entirely. */
      if (!busy) {
        raf = 0
        return
      }
      raf = visible ? requestAnimationFrame(frame) : 0
    }

    const start = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame)
    }
    wake.current = start

    let introSpent = false
    let sweepTimer: ReturnType<typeof setTimeout> | undefined
    const dropAmbient = () => {
      if (!visible || !wantLoop.current) return
      ripples.current.push({ x: 60, y: 60, t0: performance.now() })
      start()
      /* Jittered, or every lattice on the page ripples in unison and the
         gallery reads as one page-wide flash. */
      sweepTimer = setTimeout(dropAmbient, REST_MS + Math.random() * 2400)
    }
    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting)
        if (!visible) return
        if (wantIntro.current && !introSpent) {
          introSpent = true
          ripples.current.push({ x: 60, y: 60, t0: performance.now() })
          if (wantLoop.current) {
            clearTimeout(sweepTimer)
            sweepTimer = setTimeout(dropAmbient, LIFE * 1000 + REST_MS)
          }
        } else if (wantLoop.current && !sweepTimer) {
          sweepTimer = setTimeout(dropAmbient, Math.random() * REST_MS)
        }
        start()
      },
      { rootMargin: "80px" },
    )
    io.observe(svg)
    start()

    return () => {
      visible = false
      wake.current = () => {}
      cancelAnimationFrame(raf)
      clearTimeout(sweepTimer)
      io.disconnect()
      mo.disconnect()
    }
  }, [nodes])

  /* Offset and scale both come from the same rect, so the ratio survives
     any zoom the page applies. */
  const track = (e: React.PointerEvent) => {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r || r.width < 1) return
    const x = ((e.clientX - r.left) / r.width) * 120
    const y = ((e.clientY - r.top) / r.height) * 120
    const p = lastSpawn.current
    /* Throttled by distance, not by time: a slow drag should leave the same
       trail of ripples as a fast one, just spread over longer. */
    if (Math.hypot(x - p.x, y - p.y) < SPAWN_GAP) return
    lastSpawn.current = { x, y }
    const live = ripples.current
    if (live.length >= MAX_RIPPLES) live.shift()
    live.push({ x, y, t0: performance.now() })
    wake.current()
  }

  const dot = step * 0.34
  const bar = step * 0.26

  return (
    <svg
      ref={svgRef}
      className={["rg-wvill", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? `A ${scene} lattice that ripples outward from the pointer`}
      onPointerMove={track}
      onPointerEnter={track}
    >
      {nodes.map((n, i) =>
        scene === "bars" ? (
          <rect
            key={`${n.x}-${n.y}`}
            ref={(el) => {
              els.current[i] = el
            }}
            x={n.x - bar}
            y={n.y - step * 0.42}
            width={bar * 2}
            height={step * 0.84}
            rx={bar}
            className="rg-wv-core"
          />
        ) : (
          <circle
            key={`${n.x}-${n.y}`}
            ref={(el) => {
              els.current[i] = el
            }}
            cx={n.x}
            cy={n.y}
            r={dot}
            className="rg-wv-core"
          />
        ),
      )}
    </svg>
  )
}

export default WaveIllustration
