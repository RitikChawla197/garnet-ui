"use client"

import * as React from "react"
import "./field-illustration.css"

export type FieldShape =
  | "bolt"
  | "arrow"
  | "circle"
  | "square"
  | "ring"
  | "hex"
  | "star"
  | "heart"
export type FieldPlay = "loop" | "inView" | "hover"

export interface FieldIllustrationProps {
  shape?: FieldShape
  /**
   * "loop" sweeps a slow wave across the field every few seconds, parking
   * the frame loop in between. "inView" sweeps once when it first appears.
   * "hover" reacts to the pointer and nothing else.
   */
  play?: FieldPlay
  size?: number
  label?: string
  className?: string
}

/* Deliberately fat. The first cut of this was a realistic bolt about 20
   units wide in a 120 box, which sampled to 72 tiles and read as a sprinkle
   rather than a shape - a tile field needs area, not accuracy. */
const BOLT: [number, number][] = [
  [82, 4], [22, 64], [52, 64], [38, 116], [98, 52], [66, 52],
]
const ARROW: [number, number][] = [
  [60, 10], [96, 52], [76, 52], [76, 108], [44, 108], [44, 52], [24, 52],
]

/** Ray casting. Cheap, runs once per shape, no DOM needed. */
function inPoly(x: number, y: number, poly: [number, number][]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

/** Regular polygon on a circle of radius r, first vertex pointing up. */
function regular(n: number, r: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    return [60 + Math.cos(a) * r, 60 + Math.sin(a) * r] as [number, number]
  })
}

const HEX = regular(6, 48)

/* Alternating outer and inner radius - a star is just a 10-gon whose
   vertices take turns. */
const STAR: [number, number][] = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2
  const r = i % 2 === 0 ? 50 : 21
  return [60 + Math.cos(a) * r, 60 + Math.sin(a) * r]
})

const INSIDE: Record<FieldShape, (x: number, y: number) => boolean> = {
  bolt: (x, y) => inPoly(x, y, BOLT),
  arrow: (x, y) => inPoly(x, y, ARROW),
  circle: (x, y) => (x - 60) ** 2 + (y - 60) ** 2 <= 44 ** 2,
  square: (x, y) => x >= 20 && x <= 100 && y >= 20 && y <= 100,
  /* An annulus: the hole is what makes the falloff legible, because you can
     watch tiles cross an edge on both sides at once. */
  ring: (x, y) => {
    const d2 = (x - 60) ** 2 + (y - 60) ** 2
    return d2 <= 48 ** 2 && d2 >= 26 ** 2
  },
  hex: (x, y) => inPoly(x, y, HEX),
  star: (x, y) => inPoly(x, y, STAR),
  /* The implicit heart curve, rather than a traced polygon: the cusp and
     the point stay clean at any grid step this way. */
  heart: (x, y) => {
    const u = (x - 60) / 42
    const v = (64 - y) / 42
    const a = u * u + v * v - 1
    return a * a * a - u * u * v * v * v <= 0
  },
}

interface Tile {
  x: number
  y: number
  /** Fixed per tile so the field twists rather than all turning one way. */
  spin: number
}

function buildTiles(shape: FieldShape, step: number): Tile[] {
  const test = INSIDE[shape]
  const out: Tile[] = []
  for (let y = step / 2; y < 120; y += step) {
    for (let x = step / 2; x < 120; x += step) {
      if (!test(x, y)) continue
      /* Deterministic from position, never Math.random: a random value here
         would differ between server and client and break hydration. */
      const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      out.push({ x, y, spin: (n - Math.floor(n)) * 2 - 1 })
    }
  }
  return out
}

/* Field constants. RADIUS is in viewBox units, so the influence area scales
   with the drawing rather than with how large it happens to be rendered. */
const RADIUS = 34
const PUSH = 7
const GROW = 1.25
const SPIN = 38
const K = 0.14
const DAMP = 0.78
/** Length of one sweep. */
const INTRO_MS = 1500
/**
 * Quiet time between sweeps when play="loop".
 *
 * The loop PARKS during this, so the cost of ambient life is the sweep's
 * duty cycle - roughly a third - rather than a frame every frame. That
 * distinction is the whole reason the permanent shimmer had to go: it kept
 * every tile dirty forever and ran the page at 13fps with the cursor
 * somewhere else entirely.
 */
const REST_MS = 5200

/**
 * How many fields may sweep at the same moment, across every instance on
 * the page. Jittered rests spread things out but do not BOUND them: put
 * enough fields on screen and some number of them always overlap, so the
 * cost grows with the gallery. A shared token caps it instead - the ninth
 * field waits rather than making the page slower than the eighth did.
 */
const MAX_CONCURRENT_SWEEPS = 2
let sweepsRunning = 0

export function FieldIllustration({
  shape = "bolt",
  play = "loop",
  size = 120,
  label,
  className,
}: FieldIllustrationProps) {
  /* Denser grids look better large and cost more; a gallery renders two
     dozen of these at once, so small instances get fewer tiles. */
  const step = size < 150 ? 5.6 : 3.8
  const tiles = React.useMemo(() => buildTiles(shape, step), [shape, step])

  const svgRef = React.useRef<SVGSVGElement | null>(null)
  const nodes = React.useRef<(SVGRectElement | null)[]>([])
  const pointer = React.useRef({ x: 0, y: 0, on: false })
  const wantIntro = React.useRef(play !== "hover")
  const wantLoop = React.useRef(play === "loop")
  /* Set by the effect so the pointer handlers can restart a parked loop. */
  const wake = React.useRef<() => void>(() => {})

  React.useEffect(() => {
    wantIntro.current = play !== "hover"
    wantLoop.current = play === "loop"
  }, [play])

  React.useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    /**
     * Brightness is carried by fill, not opacity. A translucent tile on a
     * near-black page blends toward black, so the whole field reads as
     * faded - which is exactly what the first cut of this did. Colour keeps
     * every tile fully opaque at rest and lets the theme choose which way
     * "hot" goes: toward white on a dark page, toward full accent on paper.
     */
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

    const state = tiles.map(() => ({ x: 0, y: 0, k: 0, r: 0, vx: 0, vy: 0, vk: 0, vr: 0 }))
    /* Last shade written per tile, so a frame only touches fill where it
       actually changed. Most tiles are far from the pointer and never do. */
    const shade = new Int8Array(tiles.length).fill(-1)
    /**
     * Last transform written per tile, quantised. Comparing four integers is
     * far cheaper than building a transform string and handing it to the
     * style system, and when the field is at rest nothing is written at all.
     */
    const last = new Int32Array(tiles.length * 4)

    const STEPS = 20
    let lut: string[] = []
    const buildLut = () => {
      const a = tone("--rg-fd-rest")
      const b = tone("--rg-fd-hot")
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

    /* Theme and accent are both switchable at runtime in this app, and the
       ramp is derived from them, so it has to be rebuilt when they move. */
    const mo = new MutationObserver(buildLut)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })

    let raf = 0
    let visible = true
    let introAt: number | null = null
    let introSpent = false
    let sweepTimer: ReturnType<typeof setTimeout> | undefined
    let holdsToken = false
    const scheduleSweep = (delay: number) => {
      clearTimeout(sweepTimer)
      sweepTimer = setTimeout(() => {
        if (!visible || !wantLoop.current) return
        if (sweepsRunning >= MAX_CONCURRENT_SWEEPS) {
          /* Busy right now. Try again shortly rather than queueing, so
             the fields stay out of step instead of all going at once the
             moment a slot frees. */
          scheduleSweep(600 + Math.random() * 900)
          return
        }
        sweepsRunning += 1
        holdsToken = true
        introAt = performance.now()
        start()
      }, delay)
    }
    const EPS = 0.0015

    const frame = (now: number) => {
      const p = pointer.current
      let busy = false

      if (introAt !== null && now - introAt > INTRO_MS) {
        introAt = null
        if (holdsToken) {
          holdsToken = false
          sweepsRunning = Math.max(0, sweepsRunning - 1)
        }
        /* Rest, then sweep again. Parking in between is what keeps this
           affordable with four fields on one page. */
        if (wantLoop.current && visible) scheduleSweep(REST_MS + Math.random() * 2600)
        introSpent = true
      }

      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i]
        const s = state[i]
        let tx = 0
        let ty = 0
        let tk = 0
        let tr = 0

        if (p.on) {
          const dx = t.x - p.x
          const dy = t.y - p.y
          const d = Math.hypot(dx, dy)
          if (d < RADIUS) {
            const f = 1 - d / RADIUS
            const e = f * f
            const inv = d > 0.001 ? 1 / d : 0
            tx = dx * inv * e * PUSH
            ty = dy * inv * e * PUSH
            tk = e
            tr = e * SPIN * t.spin
          }
        } else if (introAt !== null) {
          /**
           * A single ring sweeping outward when the field first comes into
           * view. This replaced a permanent idle shimmer, which looked fine
           * and cost everything: it left every tile dirty on every frame, so
           * the loop could never park and four fields on one page ran the
           * whole document at 13fps with the cursor elsewhere.
           */
          const age = (now - introAt) / 1000
          /* A narrow band, because its width is what sets the cost: every
             tile inside it is dirty on every frame of the sweep, and a
             page can have eight of these going at once. 15 reads as a
             wave just as clearly as 26 did and touches far fewer tiles.
             The amplitude matters as much: shade is quantised to 20 steps,
             so a gentler lift crosses fewer of them and writes fewer
             styles, on top of the settle tail being shorter. */
          const ring = 1 - Math.abs(Math.hypot(t.x - 60, t.y - 60) - age * 92) / 15
          if (ring > 0) tk = ring * 0.34
        }

        s.vx = (s.vx + (tx - s.x) * K) * DAMP
        s.vy = (s.vy + (ty - s.y) * K) * DAMP
        s.vk = (s.vk + (tk - s.k) * K) * DAMP
        s.vr = (s.vr + (tr - s.r) * K) * DAMP
        s.x += s.vx
        s.y += s.vy
        s.k += s.vk
        s.r += s.vr

        if (
          !busy &&
          (Math.abs(s.vx) > EPS || Math.abs(s.vy) > EPS ||
            Math.abs(s.vk) > EPS || Math.abs(s.vr) > EPS ||
            Math.abs(tx - s.x) > EPS || Math.abs(ty - s.y) > EPS ||
            Math.abs(tk - s.k) > EPS || Math.abs(tr - s.r) > EPS)
        ) {
          busy = true
        }

        const el = nodes.current[i]
        if (!el) continue

        const qx = Math.round(s.x * 50)
        const qy = Math.round(s.y * 50)
        const qr = Math.round(s.r * 5)
        const qk = Math.round(s.k * 200)
        const b = i * 4
        if (last[b] !== qx || last[b + 1] !== qy || last[b + 2] !== qr || last[b + 3] !== qk) {
          el.style.transform = `translate(${(qx / 50).toFixed(2)}px, ${(qy / 50).toFixed(2)}px) rotate(${(qr / 5).toFixed(1)}deg) scale(${(1 + (qk / 200) * GROW).toFixed(3)})`
          last[b] = qx
          last[b + 1] = qy
          last[b + 2] = qr
          last[b + 3] = qk
        }

        const idx = Math.max(0, Math.min(STEPS - 1, Math.round(s.k * (STEPS - 1))))
        if (shade[i] !== idx) {
          el.style.fill = lut[idx]
          shade[i] = idx
        }
      }

      /**
       * Park whenever nothing is left to animate - including while the
       * cursor is resting inside the field, which is a settled state like
       * any other. Every pointer event wakes the loop, leaving included, so
       * there is no way to park and miss a change.
       */
      if (!busy && introAt === null) {
        raf = 0
        return
      }
      raf = visible ? requestAnimationFrame(frame) : 0
    }

    const start = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame)
    }
    wake.current = start

    /* Two dozen illustrations share this page, so a field that is off screen
       stops its loop rather than idling. */
    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting)
        if (!visible) return
        if (wantIntro.current && !introSpent && introAt === null) {
          introSpent = true
          introAt = performance.now()
          /* Stagger the first sweep per instance, or every field on the
             page pulses in unison, which reads as a page-wide flash
             rather than as several things quietly alive. */
        } else if (wantLoop.current && introAt === null && !sweepTimer) {
          scheduleSweep(Math.random() * REST_MS)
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
      /* Unmounting mid-sweep must give the token back, or the page slowly
         starves itself of slots as fields scroll away. */
      if (holdsToken) {
        holdsToken = false
        sweepsRunning = Math.max(0, sweepsRunning - 1)
      }
      io.disconnect()
      mo.disconnect()
    }
  }, [tiles])

  /**
   * Both the offset and the scale come from the same rect, so the ratio is
   * correct under any zoom - which the catalogue's compact view applies.
   */
  const track = (e: React.PointerEvent) => {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r || r.width < 1) return
    pointer.current = {
      x: ((e.clientX - r.left) / r.width) * 120,
      y: ((e.clientY - r.top) / r.height) * 120,
      on: true,
    }
    wake.current()
  }

  const side = step * 0.66

  return (
    <svg
      ref={svgRef}
      className={["rg-fdill", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? `A field of tiles in the shape of a ${shape}, reacting to the pointer`}
      onPointerMove={track}
      onPointerEnter={track}
      onPointerLeave={() => {
        pointer.current = { ...pointer.current, on: false }
        /* The loop may already be parked, and the field still has to settle
           back, so leaving has to wake it just as arriving does. */
        wake.current()
      }}
    >
      {tiles.map((t, i) => (
        <rect
          key={`${t.x}-${t.y}`}
          ref={(el) => {
            nodes.current[i] = el
          }}
          x={t.x - side / 2}
          y={t.y - side / 2}
          width={side}
          height={side}
          rx={side * 0.18}
          className="rg-fd-core"
        />
      ))}
    </svg>
  )
}

export default FieldIllustration
