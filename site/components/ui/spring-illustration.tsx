"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import "./spring-illustration.css"

export type SpringScene =
  | "deploy"
  | "build"
  | "sync"
  | "secure"
  | "analyze"
  | "automate"

export type SpringPlay = "loop" | "inView" | "hover"

export interface SpringIllustrationProps {
  scene?: SpringScene
  /**
   * loop keeps beating, inView runs one pass when scrolled to, hover runs
   * while the pointer is on it. Hover alone is a trap on touch, where there
   * is no hover — so it falls back to a single in-view pass there.
   */
  play?: SpringPlay
  size?: number
  /** Milliseconds between beats in loop mode. */
  period?: number
  label?: string
  className?: string
}

/**
 * The motion vocabulary. Three springs, used across every scene, so six
 * drawings read as one set rather than six animations that happen to be
 * the same colour. "launch" is the signature: it overshoots visibly and
 * settles in two decaying bounces, which is what makes the set feel springy
 * rather than merely eased.
 */
export const SPRING = {
  launch: { type: "spring" as const, stiffness: 320, damping: 11, mass: 0.9 },
  settle: { type: "spring" as const, stiffness: 420, damping: 22, mass: 0.8 },
  drop: { type: "spring" as const, stiffness: 260, damping: 15, mass: 1.25 },
} satisfies Record<string, Transition>

const STILL: Transition = { duration: 0 }

/**
 * Motion writes `transform-origin: 50% 50%; transform-box: fill-box` inline
 * on every animated SVG element, and an inline style beats any stylesheet
 * rule, so overriding the origin in CSS silently does nothing. Anything that
 * scales or turns about a point other than its own centre has to pass the
 * origin through motion's own style prop, which it merges rather than
 * overwrites.
 */
const ORIGIN: Record<"bottom" | "top" | "canvas", React.CSSProperties> = {
  bottom: { transformBox: "fill-box", transformOrigin: "center bottom" },
  top: { transformBox: "fill-box", transformOrigin: "center top" },
  /* The ring turns about the canvas centre, not its own bounding box: the
     arrowhead skews that box, and turning about it makes the whole ring
     orbit instead of spinning in place. */
  canvas: { transformBox: "view-box", transformOrigin: "60px 60px" },
}

interface SceneProps {
  on: boolean
  beat: number
  t: Transition
  launch: Transition
}

function Deploy({ on, t, launch }: SceneProps) {
  return (
    <>
      <rect x="36" y="98" width="48" height="8" rx="4" className="rg-si-pale" />
      <motion.ellipse
        data-anim
        cx="60"
        cy="97"
        rx="17"
        ry="3.5"
        className="rg-si-deep"
        animate={{ scaleX: on ? 1.3 : 0.82, opacity: on ? 0.12 : 0.3 }}
        transition={launch}
      />
      <motion.circle
        data-anim
        cx="24"
        cy="40"
        r="3.5"
        className="rg-si-light"
        animate={{ y: on ? -9 : 3 }}
        transition={t}
      />
      <motion.circle
        data-anim
        cx="98"
        cy="32"
        r="4.5"
        className="rg-si-pale"
        animate={{ y: on ? 7 : -4 }}
        transition={t}
      />
      <motion.g
        style={ORIGIN.bottom}
        animate={{
          y: on ? -24 : 4,
          scaleY: on ? 1.05 : 0.93,
          scaleX: on ? 0.96 : 1.06,
        }}
        transition={launch}
      >
        <motion.path
          style={ORIGIN.top}
          d="M53 78 q7 17 7 17 q0 0 7 -17 z"
          className="rg-si-light"
          animate={{ scaleY: on ? 1.15 : 0.5, opacity: on ? 1 : 0.55 }}
          transition={t}
        />
        <path d="M52 58 l-12 19 12 -5 z" className="rg-si-deep" />
        <path d="M68 58 l12 19 -12 -5 z" className="rg-si-deep" />
        <path d="M60 20 c13 9 16 31 14 49 h-28 c-2 -18 1 -40 14 -49 z" className="rg-si-core" />
        <circle cx="60" cy="44" r="7" className="rg-si-hi" />
      </motion.g>
    </>
  )
}

function Build({ on, t }: SceneProps) {
  const bars = [
    { y: 24, cls: "rg-si-light" },
    { y: 50, cls: "rg-si-core" },
    { y: 76, cls: "rg-si-deep" },
  ]
  return (
    <>
      {bars.map((b, i) => (
        <motion.g
          key={b.y}
          data-anim
          animate={{ x: on ? 0 : -74, opacity: on ? 1 : 0 }}
          /* Forward stagger on the way in, reversed on the way out — the
             last thing to arrive is the first to leave, which reads as a
             stack being unbuilt rather than sliding off as a block. */
          transition={{ ...t, delay: on ? i * 0.07 : (bars.length - 1 - i) * 0.05 }}
        >
          <rect x="26" y={b.y} width="68" height="18" rx="9" className={b.cls} />
          <circle cx="39" cy={b.y + 9} r="4.5" className="rg-si-hi" />
        </motion.g>
      ))}
    </>
  )
}

function Sync({ on, t, launch }: SceneProps) {
  return (
    <>
      <motion.circle
        data-anim
        cx="28"
        cy="60"
        r="15"
        fill="none"
        strokeWidth="3"
        className="rg-si-stroke-light"
        animate={{ scale: on ? 2.1 : 1, opacity: on ? 0 : 0.6 }}
        transition={{ ...t, duration: 0.9 }}
      />
      <path
        d="M46 60 H74"
        fill="none"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray="2 11"
        className="rg-si-stroke-pale"
      />
      <circle cx="28" cy="60" r="15" className="rg-si-core" />
      <motion.rect
        data-anim
        x="76"
        y="45"
        width="30"
        height="30"
        rx="11"
        className="rg-si-deep"
        animate={{ scale: on ? 1.12 : 1 }}
        transition={launch}
      />
      <motion.circle
        data-anim
        cx="46"
        cy="60"
        r="5.5"
        className="rg-si-core"
        animate={{ x: on ? 29 : 0 }}
        transition={launch}
      />
    </>
  )
}

function Secure({ on, t, launch }: SceneProps) {
  return (
    <>
      <motion.circle
        data-anim
        cx="60"
        cy="76"
        r="26"
        fill="none"
        strokeWidth="3"
        className="rg-si-stroke-light"
        animate={{ scale: on ? 1.5 : 1, opacity: on ? 0 : 0.5 }}
        transition={{ ...t, duration: 0.8 }}
      />
      <motion.path
        data-anim="bottom"
        d="M46 58 v-11 a14 14 0 0 1 28 0 v11"
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        className="rg-si-stroke-deep"
        animate={{ y: on ? 0 : -13 }}
        transition={launch}
      />
      <rect x="34" y="56" width="52" height="42" rx="11" className="rg-si-core" />
      <circle cx="60" cy="72" r="5.5" className="rg-si-hi" />
      <rect x="57.5" y="74" width="5" height="12" rx="2.5" className="rg-si-hi" />
    </>
  )
}

function Analyze({ on, t }: SceneProps) {
  const cols = [
    { x: 30, h: 30, cls: "rg-si-pale" },
    { x: 53, h: 56, cls: "rg-si-core" },
    { x: 76, h: 42, cls: "rg-si-light" },
  ]
  return (
    <>
      <rect x="24" y="96" width="72" height="5" rx="2.5" className="rg-si-pale" />
      {cols.map((c, i) => (
        <motion.rect
          key={c.x}
          style={ORIGIN.bottom}
          x={c.x}
          y={96 - c.h}
          width="16"
          height={c.h}
          rx="8"
          className={c.cls}
          animate={{ scaleY: on ? 1 : 0.1 }}
          transition={{ ...t, delay: on ? i * 0.08 : (cols.length - 1 - i) * 0.05 }}
        />
      ))}
      <motion.circle
        data-anim
        cx="61"
        cy="32"
        r="6"
        className="rg-si-deep"
        animate={{ y: on ? 0 : 54, opacity: on ? 1 : 0 }}
        transition={{ ...t, delay: on ? 0.18 : 0 }}
      />
    </>
  )
}

function Automate({ beat, launch }: SceneProps) {
  return (
    <>
      {/* Circumference at r=30 is 188.5, so a 141 dash is three quarters of
          the ring: the arc runs from 3 o'clock clockwise to 12, where the
          arrowhead caps it, and the 47.5 gap closes back to the start. Butt
          caps rather than round, so the arc ends exactly under the arrow
          instead of overshooting it by half the stroke width. */}
      <motion.g style={ORIGIN.canvas} animate={{ rotate: beat * 90 }} transition={launch}>
        <circle
          cx="60"
          cy="60"
          r="30"
          fill="none"
          strokeWidth="10"
          strokeLinecap="butt"
          strokeDasharray="141 47.5"
          className="rg-si-stroke-light"
        />
        <path d="M60 21 L79 30 L60 39 Z" className="rg-si-core" />
      </motion.g>
      <circle cx="60" cy="60" r="12" className="rg-si-deep" />
      <circle cx="60" cy="60" r="4.5" className="rg-si-hi" />
    </>
  )
}

const SCENES: Record<SpringScene, (p: SceneProps) => React.ReactElement> = {
  deploy: Deploy,
  build: Build,
  sync: Sync,
  secure: Secure,
  analyze: Analyze,
  automate: Automate,
}

const LABELS: Record<SpringScene, string> = {
  deploy: "A rocket springing up off its platform",
  build: "Three bars snapping into a stack",
  sync: "A pulse travelling between two linked nodes",
  secure: "A padlock shackle springing shut",
  analyze: "Three columns springing up to their values",
  automate: "A loop turning a quarter at a time",
}

export function SpringIllustration({
  scene = "deploy",
  play = "loop",
  size = 120,
  period = 1150,
  label,
  className,
}: SpringIllustrationProps) {
  const reduce = useReducedMotion()
  const [beat, setBeat] = React.useState(0)
  const [hovered, setHovered] = React.useState(false)
  const [seen, setSeen] = React.useState(false)
  const ref = React.useRef<SVGSVGElement | null>(null)

  /**
   * Hover is detected in an effect, never in initial state: deciding it
   * during render would differ between server and client and blow up
   * hydration. Until the effect runs we assume no hover, which is also
   * what the server rendered.
   */
  const [canHover, setCanHover] = React.useState(false)
  React.useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover)").matches)
  }, [])

  const mode: SpringPlay = play === "hover" && !canHover ? "inView" : play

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

  const beatValue = mode === "loop" ? beat : mode === "hover" ? (hovered ? 1 : 0) : seen ? 1 : 0
  /* Reduced motion gets the resolved frame, not the resting one — a still
     of the finished state is the useful picture, an empty platform is not. */
  const on = reduce ? true : beatValue % 2 === 1
  const Scene = SCENES[scene]
  const t = reduce ? STILL : SPRING.settle
  const launch = reduce ? STILL : SPRING.launch

  return (
    <svg
      ref={ref}
      className={["rg-spill", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? LABELS[scene]}
      onPointerEnter={mode === "hover" ? () => setHovered(true) : undefined}
      onPointerLeave={mode === "hover" ? () => setHovered(false) : undefined}
    >
      <Scene on={on} beat={reduce ? 1 : beatValue} t={t} launch={launch} />
    </svg>
  )
}

export default SpringIllustration
