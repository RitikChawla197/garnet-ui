"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import "./flow-illustration.css"

export type FlowScene =
  | "upload"
  | "connect"
  | "route"
  | "chart"
  | "branch"
  | "signature"

export type FlowPlay = "loop" | "inView" | "hover"

export interface FlowIllustrationProps {
  scene?: FlowScene
  play?: FlowPlay
  size?: number
  period?: number
  label?: string
  className?: string
}

/**
 * This set's signature is the one thing a spring cannot do: the line draws
 * itself. pathLength wants a duration and an ease, not stiffness and damping
 * - a spring would make the tip of a drawing stroke accelerate and overshoot,
 * which is not how anything is ever drawn. The endpoints that land once a
 * stroke finishes do get a spring, because those are objects arriving.
 */
export const DRAW = {
  stroke: { duration: 0.85, ease: [0.37, 0, 0.26, 1] } as Transition,
  land: { type: "spring", stiffness: 420, damping: 18, mass: 0.7 } as Transition,
}

const STILL: Transition = { duration: 0 }

const CENTER: React.CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "center",
}

interface SceneProps {
  on: boolean
  t: Transition
  land: Transition
}

/** A stroke that draws itself, then holds. */
function Draw({
  d,
  on,
  t,
  delay = 0,
  w = 6,
  cls = "rg-fi-stroke-core",
}: {
  d: string
  on: boolean
  t: Transition
  delay?: number
  w?: number
  cls?: string
}) {
  return (
    <motion.path
      d={d}
      fill="none"
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cls}
      initial={{ pathLength: 0 }}
      animate={{ pathLength: on ? 1 : 0 }}
      transition={{ ...t, delay: on ? delay : 0 }}
    />
  )
}

/** An endpoint that lands once its stroke has arrived. */
function Land({
  cx,
  cy,
  r,
  on,
  land,
  delay = 0,
  cls = "rg-fi-core",
}: {
  cx: number
  cy: number
  r: number
  on: boolean
  land: Transition
  delay?: number
  cls?: string
}) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      className={cls}
      style={CENTER}
      initial={{ scale: 0 }}
      animate={{ scale: on ? 1 : 0 }}
      transition={{ ...land, delay: on ? delay : 0 }}
    />
  )
}

function Upload({ on, t, land }: SceneProps) {
  return (
    <>
      <circle cx="46" cy="34" r="13" className="rg-fi-pale" />
      <circle cx="62" cy="29" r="17" className="rg-fi-pale" />
      <circle cx="77" cy="38" r="11" className="rg-fi-pale" />
      <rect x="42" y="36" width="44" height="14" rx="7" className="rg-fi-pale" />
      <rect x="36" y="102" width="48" height="8" rx="4" className="rg-fi-deep" />
      <Draw d="M60 100 V62" on={on} t={t} />
      <Draw d="M47 74 L60 60 L73 74" on={on} t={t} delay={0.5} />
      <Land cx={60} cy={56} r={5} on={on} land={land} delay={1.1} />
    </>
  )
}

function Connect({ on, t, land }: SceneProps) {
  const spokes: [number, number][] = [
    [30, 32],
    [90, 28],
    [26, 88],
    [88, 86],
  ]
  return (
    <>
      {spokes.map(([x, y], i) => (
        <Draw
          key={`${x}-${y}`}
          d={`M${x} ${y} L58 60`}
          on={on}
          t={t}
          delay={i * 0.11}
          w={4.5}
          cls="rg-fi-stroke-light"
        />
      ))}
      {spokes.map(([x, y], i) => (
        <Land
          key={`n-${x}-${y}`}
          cx={x}
          cy={y}
          r={9}
          on={on}
          land={land}
          delay={0.55 + i * 0.09}
          cls="rg-fi-deep"
        />
      ))}
      <circle cx="58" cy="60" r="12" className="rg-fi-core" />
      <circle cx="58" cy="60" r="4.5" className="rg-fi-hi" />
    </>
  )
}

function Route({ on, t, land }: SceneProps) {
  return (
    <>
      <Draw
        d="M22 100 C 44 94, 34 68, 54 62 S 80 54, 86 30"
        on={on}
        t={t}
        w={6}
        cls="rg-fi-stroke-light"
      />
      <Land cx={22} cy={100} r={6} on={on} land={land} cls="rg-fi-deep" />
      <motion.g
        style={CENTER}
        initial={{ scale: 0 }}
        animate={{ scale: on ? 1 : 0 }}
        transition={{ ...land, delay: on ? 0.9 : 0 }}
      >
        <circle cx="86" cy="26" r="13" className="rg-fi-core" />
        <circle cx="86" cy="26" r="5" className="rg-fi-hi" />
        <path d="M80 35 L86 46 L92 35 Z" className="rg-fi-core" />
      </motion.g>
    </>
  )
}

function Chart({ on, t, land }: SceneProps) {
  return (
    <>
      <rect x="20" y="96" width="82" height="5" rx="2.5" className="rg-fi-pale" />
      <rect x="20" y="30" width="5" height="66" rx="2.5" className="rg-fi-pale" />
      <Draw d="M28 84 L46 66 L62 74 L78 44 L96 30" on={on} t={t} w={6.5} />
      <Land cx={96} cy={30} r={7} on={on} land={land} delay={0.85} />
      <Land cx={62} cy={74} r={4.5} on={on} land={land} delay={0.55} cls="rg-fi-deep" />
    </>
  )
}

function Branch({ on, t, land }: SceneProps) {
  return (
    <>
      <Draw d="M44 18 V102" on={on} t={t} w={6} cls="rg-fi-stroke-deep" />
      <Draw
        d="M44 42 C 72 42, 82 54, 82 70 C 82 88, 64 92, 44 92"
        on={on}
        t={t}
        delay={0.35}
        w={6}
        cls="rg-fi-stroke-core"
      />
      <Land cx={44} cy={28} r={7.5} on={on} land={land} delay={0.4} cls="rg-fi-deep" />
      <Land cx={82} cy={70} r={7.5} on={on} land={land} delay={0.95} />
      <Land cx={44} cy={92} r={7.5} on={on} land={land} delay={1.25} cls="rg-fi-deep" />
    </>
  )
}

function Signature({ on, t, land }: SceneProps) {
  return (
    <>
      <rect x="20" y="88" width="82" height="4" rx="2" className="rg-fi-pale" />
      <Draw
        d="M28 80 C 36 52, 44 50, 46 72 C 48 90, 56 86, 60 66 C 64 46, 73 54, 71 74 C 70 83, 78 81, 92 60"
        on={on}
        t={t}
        w={5.5}
      />
      <Land cx={28} cy={80} r={4} on={on} land={land} cls="rg-fi-deep" />
      <motion.rect
        x="20"
        y="96"
        width="36"
        height="6"
        rx="3"
        className="rg-fi-light"
        style={CENTER}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: on ? 1 : 0 }}
        transition={{ ...land, delay: on ? 1 : 0 }}
      />
    </>
  )
}

const SCENES: Record<FlowScene, (p: SceneProps) => React.ReactElement> = {
  upload: Upload,
  connect: Connect,
  route: Route,
  chart: Chart,
  branch: Branch,
  signature: Signature,
}

const LABELS: Record<FlowScene, string> = {
  upload: "An arrow drawing upward into a cloud",
  connect: "Four nodes drawing links into a hub",
  route: "A winding route drawing toward a map pin",
  chart: "A trend line drawing itself across an axis",
  branch: "A branch drawing out from a trunk and merging back",
  signature: "A signature drawing itself along a ruled line",
}

export function FlowIllustration({
  scene = "upload",
  play = "loop",
  size = 120,
  period = 2400,
  label,
  className,
}: FlowIllustrationProps) {
  const reduce = useReducedMotion()
  const [beat, setBeat] = React.useState(0)
  const [hovered, setHovered] = React.useState(false)
  const [seen, setSeen] = React.useState(false)
  const ref = React.useRef<SVGSVGElement | null>(null)

  const [canHover, setCanHover] = React.useState(false)
  React.useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover)").matches)
  }, [])

  const mode: FlowPlay = play === "hover" && !canHover ? "inView" : play

  /**
   * A gallery renders two dozen of these at once and most are off screen.
   * Without this gate every one of them keeps beating and springing out of
   * view, which is wasted work on every frame the page renders.
   */
  const [onScreen, setOnScreen] = React.useState(true)
  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => setOnScreen(Boolean(entries[0]?.isIntersecting)),
      { rootMargin: "80px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  React.useEffect(() => {
    if (reduce || mode !== "loop" || !onScreen) return
    const id = window.setInterval(() => setBeat((b) => b + 1), period)
    return () => window.clearInterval(id)
  }, [reduce, mode, period, onScreen])

  React.useEffect(() => {
    if (mode !== "inView" || seen) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [mode, seen])

  const value = mode === "loop" ? beat : mode === "hover" ? (hovered ? 1 : 0) : seen ? 1 : 0
  /* Reduced motion gets the drawn state: a half-drawn line is not a picture. */
  const on = reduce ? true : value % 2 === 1
  const Scene = SCENES[scene]

  return (
    <svg
      ref={ref}
      className={["rg-fill", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? LABELS[scene]}
      onPointerEnter={mode === "hover" ? () => setHovered(true) : undefined}
      onPointerLeave={mode === "hover" ? () => setHovered(false) : undefined}
    >
      <Scene
        on={on}
        t={reduce ? STILL : DRAW.stroke}
        land={reduce ? STILL : DRAW.land}
      />
    </svg>
  )
}

export default FlowIllustration
