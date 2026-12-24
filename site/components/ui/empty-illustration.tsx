"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import "./empty-illustration.css"

export type EmptyScene =
  | "empty"
  | "search"
  | "offline"
  | "error"
  | "done"
  | "missing"

export type EmptyPlay = "loop" | "inView" | "hover"

export interface EmptyIllustrationProps {
  scene?: EmptyScene
  play?: EmptyPlay
  size?: number
  period?: number
  label?: string
  className?: string
}

/**
 * The signature for this set, and the reason it is a set rather than six
 * drawings: slow and nearly critically damped. An empty state is not a
 * landing-page hero - it is shown to someone who expected content and did
 * not get it, so the art drifts and settles instead of bouncing for
 * attention. Same spring across all six, as with every Garnet set.
 */
export const DRIFT = {
  drift: { type: "spring" as const, stiffness: 110, damping: 17, mass: 1.5 },
  lift: { type: "spring" as const, stiffness: 150, damping: 20, mass: 1.1 },
} satisfies Record<string, Transition>

const STILL: Transition = { duration: 0 }

/* Motion writes transform-origin inline on SVG, so a CSS rule for it is
   silently ignored. Origins travel through the style prop. */
const ORIGIN: Record<"center" | "bottom" | "canvas", React.CSSProperties> = {
  center: { transformBox: "fill-box", transformOrigin: "center" },
  bottom: { transformBox: "fill-box", transformOrigin: "center bottom" },
  canvas: { transformBox: "view-box", transformOrigin: "60px 60px" },
}

interface SceneProps {
  on: boolean
  t: Transition
  lift: Transition
}

function Empty({ on, t, lift }: SceneProps) {
  return (
    <>
      <ellipse cx="60" cy="106" rx="30" ry="4" className="rg-ei-pale" />
      <motion.rect
        x="51"
        y="22"
        width="18"
        height="18"
        rx="6"
        className="rg-ei-deep"
        animate={{ y: on ? 26 : 0, opacity: on ? 1 : 0.45 }}
        transition={lift}
      />
      <path d="M34 72 L42 102 H78 L86 72 Z" className="rg-ei-pale" />
      <rect x="28" y="62" width="64" height="11" rx="5.5" className="rg-ei-core" />
      <motion.path
        d="M48 88 H72"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="3 6"
        className="rg-ei-stroke-deep"
        animate={{ opacity: on ? 0.35 : 0.8 }}
        transition={t}
      />
    </>
  )
}

function Search({ on, t }: SceneProps) {
  return (
    <>
      <rect x="26" y="32" width="16" height="16" rx="5" className="rg-ei-pale" />
      <rect x="47" y="32" width="16" height="16" rx="5" className="rg-ei-pale" />
      <rect x="26" y="53" width="16" height="16" rx="5" className="rg-ei-pale" />
      <rect x="47" y="53" width="16" height="16" rx="5" className="rg-ei-pale" />
      <motion.g
        style={ORIGIN.center}
        animate={{ x: on ? 6 : -8, y: on ? 4 : -4 }}
        transition={t}
      >
        <circle
          cx="74"
          cy="62"
          r="20"
          fill="none"
          strokeWidth="9"
          className="rg-ei-stroke-core"
        />
        <circle
          cx="74"
          cy="62"
          r="9"
          fill="none"
          strokeWidth="2.5"
          strokeDasharray="3 4"
          className="rg-ei-stroke-deep"
        />
        <path
          d="M88 76 L100 88"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="rg-ei-stroke-core"
        />
      </motion.g>
    </>
  )
}

function Offline({ on, t }: SceneProps) {
  return (
    <>
      <motion.g style={ORIGIN.center} animate={{ y: on ? -3 : 3 }} transition={t}>
        <circle cx="46" cy="46" r="14" className="rg-ei-core" />
        <circle cx="64" cy="41" r="18" className="rg-ei-core" />
        <circle cx="80" cy="51" r="12" className="rg-ei-core" />
        <rect x="42" y="48" width="46" height="15" rx="7.5" className="rg-ei-core" />
      </motion.g>
      <rect x="56" y="74" width="9" height="13" rx="4.5" className="rg-ei-deep" />
      {/* The gap is the whole point, so it is the thing that moves. */}
      <motion.rect
        x="56"
        y="93"
        width="9"
        height="13"
        rx="4.5"
        className="rg-ei-deep"
        animate={{ y: on ? 4 : -2 }}
        transition={t}
      />
      <motion.path
        d="M48 90 H73"
        fill="none"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="rg-ei-stroke-light"
        animate={{ opacity: on ? 1 : 0.4, scaleX: on ? 1 : 0.7 }}
        style={ORIGIN.center}
        transition={t}
      />
    </>
  )
}

function ErrorScene({ on, t }: SceneProps) {
  return (
    <>
      <ellipse cx="60" cy="98" rx="28" ry="4" className="rg-ei-pale" />
      <motion.g style={ORIGIN.bottom} animate={{ rotate: on ? 3.5 : -3.5 }} transition={t}>
        <rect x="30" y="30" width="60" height="58" rx="11" className="rg-ei-core" />
        <path
          d="M30 41 a11 11 0 0 1 11 -11 h38 a11 11 0 0 1 11 11 z"
          className="rg-ei-deep"
        />
        <circle cx="39" cy="36" r="2.6" className="rg-ei-hi" />
        <circle cx="48" cy="36" r="2.6" className="rg-ei-hi" />
        <path
          d="M56 50 L66 61 L55 69 L68 82"
          fill="none"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="rg-ei-stroke-hi"
        />
      </motion.g>
    </>
  )
}

function Done({ on, t, lift }: SceneProps) {
  return (
    <>
      <motion.circle
        style={ORIGIN.center}
        cx="60"
        cy="58"
        r="26"
        fill="none"
        strokeWidth="4"
        className="rg-ei-stroke-light"
        animate={{ scale: on ? 1.55 : 1, opacity: on ? 0 : 0.65 }}
        transition={{ ...t, duration: 1.1 }}
      />
      <circle cx="60" cy="58" r="26" className="rg-ei-core" />
      <motion.path
        style={ORIGIN.center}
        d="M48 58 L56 67 L73 48"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="rg-ei-stroke-hi"
        animate={{ scale: on ? 1 : 0.72, opacity: on ? 1 : 0.55 }}
        transition={lift}
      />
      <ellipse cx="60" cy="98" rx="24" ry="4" className="rg-ei-pale" />
    </>
  )
}

function Missing({ on, t }: SceneProps) {
  return (
    <>
      <ellipse cx="60" cy="106" rx="24" ry="4" className="rg-ei-pale" />
      <rect x="55" y="36" width="10" height="68" rx="5" className="rg-ei-deep" />
      <motion.path
        style={{ transformBox: "fill-box", transformOrigin: "left center" }}
        d="M64 44 H94 L102 53 L94 62 H64 Z"
        className="rg-ei-core"
        animate={{ rotate: on ? 3 : -3 }}
        transition={t}
      />
      {/* The arm that is not there is drawn, not omitted: an empty signpost
          reads as decoration, a missing arm reads as a wrong turn. */}
      <path
        d="M56 72 H26 L18 81 L26 90 H56 Z"
        fill="none"
        strokeWidth="3"
        strokeDasharray="5 5"
        strokeLinejoin="round"
        className="rg-ei-stroke-light"
      />
    </>
  )
}

const SCENES: Record<EmptyScene, (p: SceneProps) => React.ReactElement> = {
  empty: Empty,
  search: Search,
  offline: Offline,
  error: ErrorScene,
  done: Done,
  missing: Missing,
}

const LABELS: Record<EmptyScene, string> = {
  empty: "An empty tray with nothing in it yet",
  search: "A magnifier drifting over a grid, finding nothing",
  offline: "A cloud above a severed connection",
  error: "A panel tilting with a crack across it",
  done: "A check mark inside a circle, with a ring pulsing out",
  missing: "A signpost with one arm missing",
}

export function EmptyIllustration({
  scene = "empty",
  play = "loop",
  size = 120,
  period = 1600,
  label,
  className,
}: EmptyIllustrationProps) {
  const reduce = useReducedMotion()
  const [beat, setBeat] = React.useState(0)
  const [hovered, setHovered] = React.useState(false)
  const [seen, setSeen] = React.useState(false)
  const ref = React.useRef<SVGSVGElement | null>(null)

  const [canHover, setCanHover] = React.useState(false)
  React.useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover)").matches)
  }, [])

  const mode: EmptyPlay = play === "hover" && !canHover ? "inView" : play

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
  const on = reduce ? true : value % 2 === 1
  const Scene = SCENES[scene]

  return (
    <svg
      ref={ref}
      className={["rg-eill", className].filter(Boolean).join(" ")}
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
        t={reduce ? STILL : DRIFT.drift}
        lift={reduce ? STILL : DRIFT.lift}
      />
    </svg>
  )
}

export default EmptyIllustration
