"use client"

import * as React from "react"
import "./serpentine-branch-timeline.css"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "motion/react"

export interface SerpentineBranchItem {
  id: string
  label: string
  /** Optional concise year or stage tag. */
  meta?: string
}

export interface SerpentineBranchTimelineProps {
  /** Ordered milestones branching off alternating sides of the serpentine spine. */
  items: SerpentineBranchItem[]
  /** Optional scroll container ref. Omit to bind to window scroll. */
  containerRef?: React.RefObject<HTMLElement | null>
  /** Focal scroll offset from container/window top in pixels. Defaults to 64. */
  offset?: number
  /** Compact header title. Defaults to "Branch timeline". */
  title?: string
  className?: string
}

const RAIL_WIDTH = 64
const SPINE_AMP = 7
const TIP_OFFSET = 22
const TRAVEL_SPRING = { stiffness: 150, damping: 26, mass: 0.55 } as const
const TWIG_SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.6 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

type Point = { x: number; y: number }
type BranchTwig = { d: string; tip: Point }
type Geometry = {
  spinePoints: Point[]
  twigs: BranchTwig[]
  d: string
  width: number
  height: number
}

function cubicPointAndTangent(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  t: number,
) {
  const u = 1 - t
  const uu = u * u
  const tt = t * t
  const uuu = uu * u
  const ttt = tt * t

  const x = uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x
  const y = uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y

  const tx =
    3 * uu * (p1.x - p0.x) +
    6 * u * t * (p2.x - p1.x) +
    3 * tt * (p3.x - p2.x)
  const ty =
    3 * uu * (p1.y - p0.y) +
    6 * u * t * (p2.y - p1.y) +
    3 * tt * (p3.y - p2.y)

  return { x, y, tx, ty }
}

function buildGeometry(ys: number[], cx: number): Omit<Geometry, "width" | "height"> {
  if (!ys.length) return { spinePoints: [], twigs: [], d: "" }

  const spinePoints: Point[] = ys.map((y, i) => ({
    x: cx + (i % 2 === 0 ? -SPINE_AMP : SPINE_AMP),
    y,
  }))

  const first = spinePoints[0]
  const dy0 = Math.max(4, first.y * 0.55)
  const seg0: [Point, Point, Point, Point] = [
    { x: cx, y: 0 },
    { x: cx, y: dy0 },
    { x: first.x, y: first.y - dy0 },
    first,
  ]

  const segments: [Point, Point, Point, Point][] = [seg0]
  const segs: string[] = [
    `M${seg0[0].x} ${seg0[0].y} C${seg0[1].x} ${seg0[1].y.toFixed(1)}, ${seg0[2].x} ${seg0[2].y.toFixed(1)}, ${seg0[3].x} ${seg0[3].y}`,
  ]

  for (let i = 1; i < spinePoints.length; i += 1) {
    const from = spinePoints[i - 1]
    const to = spinePoints[i]
    const dy = (to.y - from.y) * 0.54
    const seg: [Point, Point, Point, Point] = [
      from,
      { x: from.x, y: from.y + dy },
      { x: to.x, y: to.y - dy },
      to,
    ]
    segments.push(seg)
    segs.push(
      `C${seg[1].x} ${seg[1].y.toFixed(1)}, ${seg[2].x} ${seg[2].y.toFixed(1)}, ${seg[3].x} ${seg[3].y}`,
    )
  }

  // Fork every twig cleanly off an exact point & tangent on its incoming Bezier curve
  const twigs: BranchTwig[] = segments.map((seg, i) => {
    const [p0, p1, p2, p3] = seg
    const forkT = i === 0 ? 0.52 : 0.62
    const fork = cubicPointAndTangent(p0, p1, p2, p3, forkT)
    const dir = i % 2 === 0 ? -1 : 1
    const tipX = cx + dir * TIP_OFFSET
    const tipY = p3.y

    const tLen = Math.hypot(fork.tx, fork.ty) || 1
    const lead = Math.min(8, Math.max(4, Math.abs(tipY - fork.y) * 0.45))
    const cp1x = fork.x + (fork.tx / tLen) * lead
    const cp1y = fork.y + (fork.ty / tLen) * lead
    const cp2x = fork.x + (tipX - fork.x) * 0.52
    const cp2y = tipY

    const d = `M${fork.x.toFixed(1)} ${fork.y.toFixed(1)} C${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)}`
    return { d, tip: { x: tipX, y: tipY } }
  })

  return { spinePoints, twigs, d: segs.join(" ") }
}

function lengthAtY(path: SVGPathElement, total: number, y: number) {
  let lo = 0
  let hi = total
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2
    if (path.getPointAtLength(mid).y < y) lo = mid
    else hi = mid
  }
  return hi
}

/**
 * Scroll-Driven Serpentine Branch Timeline — Continuous cubic-Bezier spine with
 * bifurcating offshoot twigs, rotating faceted diamond gems, and a leading comet bead.
 */
export function SerpentineBranchTimeline({
  items,
  containerRef,
  offset = 64,
  title = "Branch timeline",
  className = "",
}: SerpentineBranchTimelineProps) {
  const reduceMotion = Boolean(useReducedMotion())
  const rowRefs = React.useRef<(HTMLLIElement | null)[]>([])
  const listRef = React.useRef<HTMLUListElement | null>(null)
  const pathRef = React.useRef<SVGPathElement | null>(null)

  const [geometry, setGeometry] = React.useState<Geometry>()
  const [reached, setReached] = React.useState(1)

  const lengths = React.useRef<number[]>([])
  const total = React.useRef(0)
  const placed = React.useRef(false)
  const pinned = React.useRef<number | null>(null)
  const userScrolled = React.useRef(false)

  const target = useMotionValue(0)
  const travel = useSpring(target, TRAVEL_SPRING)
  const distance = reduceMotion ? target : travel

  const x = useMotionValue(RAIL_WIDTH / 2)
  const y = useMotionValue(0)
  const filled = useMotionValue(0)

  const pose = React.useCallback(
    (l: number) => {
      const path = pathRef.current
      const length = total.current
      if (!path || !length) return
      const at = path.getPointAtLength(l)
      x.set(at.x)
      y.set(at.y)
      filled.set(l / length)
      setReached(Math.max(1, lengths.current.filter((n) => n <= l + 0.5).length))
    },
    [x, y, filled],
  )

  useMotionValueEvent(distance, "change", pose)

  const sync = React.useCallback(() => {
    const nodes = lengths.current
    if (!nodes.length) return

    if (pinned.current !== null) {
      target.set(nodes[pinned.current] ?? nodes[0])
      return
    }

    const scroller = containerRef?.current
    const scrollTop = scroller ? scroller.scrollTop : window.scrollY
    const viewHeight = scroller ? scroller.clientHeight : window.innerHeight
    const scrollHeight = scroller
      ? scroller.scrollHeight
      : document.documentElement.scrollHeight
    const originTop = scroller ? scroller.getBoundingClientRect().top : 0

    const remaining = Math.max(0, scrollHeight - viewHeight - scrollTop)
    const line = Math.min(offset, scrollTop)
    const anchor = line + Math.max(0, viewHeight - line - remaining)

    const tops = items.map((item) => {
      const el = document.getElementById(item.id)
      return el ? el.getBoundingClientRect().top - originTop : Infinity
    })

    const index = tops.findLastIndex((top) => top <= anchor)
    let next: number
    if (index === -1) next = nodes[0]
    else if (index === nodes.length - 1) next = nodes[index]
    else {
      const span = tops[index + 1] - tops[index]
      const progress = span > 0 ? (anchor - tops[index]) / span : 0
      next =
        nodes[index] +
        Math.min(1, Math.max(0, progress)) * (nodes[index + 1] - nodes[index])
    }

    target.set(next)
    if (!placed.current) {
      placed.current = true
      travel.jump(next)
      pose(next)
    }
  }, [containerRef, items, offset, target, travel, pose])

  useIsoLayoutEffect(() => {
    const list = listRef.current
    if (!list || !items.length) return
    const cx = RAIL_WIDTH / 2

    const measure = () => {
      const ys = items.map((_, i) => {
        const row = rowRefs.current[i]
        return row ? row.offsetTop + row.offsetHeight / 2 : 0
      })
      const built = buildGeometry(ys, cx)
      setGeometry({
        ...built,
        width: RAIL_WIDTH,
        height: list.offsetHeight,
      })
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(list)
    document.fonts?.ready.then(measure).catch(() => {})
    return () => ro.disconnect()
  }, [items])

  useIsoLayoutEffect(() => {
    const path = pathRef.current
    if (!path || !geometry) return
    total.current = path.getTotalLength()
    lengths.current = geometry.spinePoints.map((n) =>
      lengthAtY(path, total.current, n.y),
    )
    sync()
    pose(distance.get())
  }, [geometry, sync, pose, distance])

  React.useEffect(() => {
    const scroller = containerRef?.current ?? window
    const onIntent = () => {
      userScrolled.current = true
    }
    const onScroll = () => {
      if (pinned.current !== null && userScrolled.current) pinned.current = null
      sync()
    }
    scroller.addEventListener("scroll", onScroll, { passive: true })
    scroller.addEventListener("wheel", onIntent, { passive: true })
    scroller.addEventListener("touchstart", onIntent, { passive: true })
    scroller.addEventListener("pointerdown", onIntent)
    window.addEventListener("keydown", onIntent)
    window.addEventListener("resize", sync)
    return () => {
      scroller.removeEventListener("scroll", onScroll)
      scroller.removeEventListener("wheel", onIntent)
      scroller.removeEventListener("touchstart", onIntent)
      scroller.removeEventListener("pointerdown", onIntent)
      window.removeEventListener("keydown", onIntent)
      window.removeEventListener("resize", sync)
    }
  }, [containerRef, sync])

  const select = (index: number) => {
    const clamped = Math.min(items.length - 1, Math.max(0, index))
    const targetItem = items[clamped]
    if (!targetItem) return
    const el = document.getElementById(targetItem.id)
    pinned.current = clamped
    userScrolled.current = false
    sync()
    if (!el) return
    const scroller = containerRef?.current
    const top = scroller
      ? el.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop
      : el.getBoundingClientRect().top + window.scrollY
    ;(scroller ?? window).scrollTo({
      top: Math.max(0, top - offset),
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }

  const active = Math.max(0, reached - 1)
  const activeMeta = items[active]?.meta

  return (
    <nav
      data-slot="serpentine-branch-timeline"
      aria-label={title}
      className={`rg-srp ${className}`.trim()}
    >
      <div className="rg-srp__head">
        <span className="rg-srp__title">
          <svg
            viewBox="0 0 16 16"
            className="rg-srp__title-ico"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5.5 2.5C5.5 6 10.5 6 10.5 9.5S5.5 12 5.5 14" />
            <polygon points="5.5,1 7,2.5 5.5,4 4,2.5" fill="currentColor" stroke="none" />
            <polygon points="10.5,8 12,9.5 10.5,11 9,9.5" fill="currentColor" stroke="none" />
          </svg>
          <span>{title}</span>
        </span>

        {activeMeta ? (
          <span className="rg-srp__meta-slot">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={activeMeta + active}
                className="rg-srp__meta-pill"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 4, filter: "blur(3px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -4, filter: "blur(3px)" }
                }
                transition={reduceMotion ? INSTANT : SWAP_SPRING}
              >
                {activeMeta}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : null}
      </div>

      <ul ref={listRef} className="rg-srp__list">
        {geometry ? (
          <div className="rg-srp__rail-box" aria-hidden="true">
            <svg
              className="rg-srp__svg"
              width={geometry.width}
              height={geometry.height}
            >
              {/* Solid hairline base spine */}
              <path
                ref={pathRef}
                d={geometry.d}
                fill="none"
                strokeWidth="1.25"
                strokeLinecap="round"
                className="rg-srp__spine-base"
              />

              {/* Scroll-drawn illuminated spine */}
              <motion.path
                d={geometry.d}
                fill="none"
                strokeWidth="1.75"
                strokeLinecap="round"
                className="rg-srp__spine-fill"
                style={{ pathLength: filled }}
              />

              {/* Curved offshoot twigs & rotating faceted diamond gems */}
              {geometry.twigs.map((tw, i) => {
                const lit = i < reached
                const isCurrent = i === active
                return (
                  <g key={items[i]?.id ?? i}>
                    <path
                      d={tw.d}
                      fill="none"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                      className="rg-srp__twig-base"
                    />
                    <motion.path
                      d={tw.d}
                      fill="none"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      className="rg-srp__twig-active"
                      initial={false}
                      animate={{
                        pathLength: lit ? 1 : 0,
                        opacity: lit ? 1 : 0,
                      }}
                      transition={reduceMotion ? INSTANT : TWIG_SPRING}
                    />
                    <g transform={`translate(${tw.tip.x}, ${tw.tip.y})`}>
                      {isCurrent ? (
                        <circle
                          r={6.5}
                          className="rg-srp__gem-halo"
                        />
                      ) : null}
                      <motion.polygon
                        points="0,-3.6 3.6,0 0,3.6 -3.6,0"
                        className="rg-srp__gem"
                        data-lit={lit ? "on" : undefined}
                        data-current={isCurrent ? "on" : undefined}
                        initial={false}
                        animate={
                          reduceMotion
                            ? undefined
                            : {
                                scale: isCurrent ? 1.28 : lit ? 1.05 : 0.88,
                                rotate: lit ? 90 : 0,
                              }
                        }
                        transition={TWIG_SPRING}
                      />
                    </g>
                  </g>
                )
              })}
            </svg>

            {/* Luminous comet orb traveling smoothly along the S-curves */}
            <motion.span
              className="rg-srp__bead"
              style={{ x, y }}
            />
          </div>
        ) : null}

        {items.map((item, i) => {
          const isActive = i === active
          const side = i % 2 === 0 ? "left" : "right"
          const btn = (
            <button
              type="button"
              onClick={() => select(i)}
              aria-current={isActive ? "location" : undefined}
              className="rg-srp__btn"
              data-side={side}
              data-active={isActive ? "on" : undefined}
            >
              <span className="rg-srp__btn-label">{item.label}</span>
              {item.meta ? (
                <span className="rg-srp__btn-meta">{item.meta}</span>
              ) : null}
            </button>
          )

          return (
            <li
              key={item.id}
              ref={(el) => {
                rowRefs.current[i] = el
              }}
              className="rg-srp__row"
              data-side={side}
            >
              <div className="rg-srp__cell rg-srp__cell--left">
                {side === "left" ? btn : null}
              </div>
              <div className="rg-srp__spacer" aria-hidden="true" />
              <div className="rg-srp__cell rg-srp__cell--right">
                {side === "right" ? btn : null}
              </div>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default SerpentineBranchTimeline
