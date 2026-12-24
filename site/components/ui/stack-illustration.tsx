"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import "./stack-illustration.css"

export type StackScene =
  | "layers"
  | "database"
  | "server"
  | "browser"
  | "cards"
  | "cloud"

export type StackPlay = "loop" | "inView" | "hover"

export interface StackIllustrationProps {
  scene?: StackScene
  play?: StackPlay
  size?: number
  period?: number
  label?: string
  className?: string
}

/**
 * The grammar none of the other sets use: depth. Every scene is a stack that
 * pulls apart into an exploded view and closes again, and the layers are
 * staggered from the bottom up so the pile reads as resting on something
 * rather than floating. One spring across the set, moderately damped - the
 * subject is architecture, so it should feel engineered, not playful.
 */
export const LIFT = {
  lift: { type: "spring", stiffness: 240, damping: 19, mass: 0.95 } as Transition,
}

const STILL: Transition = { duration: 0 }

interface SceneProps {
  on: boolean
  t: Transition
}

/** One plate of a stack. dy is how far it travels when the stack opens. */
function Plate({
  on,
  t,
  dy,
  delay = 0,
  children,
}: {
  on: boolean
  t: Transition
  dy: number
  delay?: number
  children: React.ReactNode
}) {
  return (
    <motion.g
      animate={{ y: on ? dy : 0 }}
      /* Closing is tighter than opening: a stack falls shut faster than it
         is taken apart, and a symmetrical delay makes it feel rubbery. */
      transition={{ ...t, delay: on ? delay : delay * 0.5 }}
    >
      {children}
    </motion.g>
  )
}

function Layers({ on, t }: SceneProps) {
  return (
    <>
      <Plate on={on} t={t} dy={-24} delay={0.1}>
        <rect x="26" y="56" width="68" height="16" rx="8" className="rg-st-pale" />
      </Plate>
      <Plate on={on} t={t} dy={0} delay={0.05}>
        <rect x="26" y="66" width="68" height="16" rx="8" className="rg-st-core" />
      </Plate>
      <Plate on={on} t={t} dy={18}>
        <rect x="26" y="76" width="68" height="16" rx="8" className="rg-st-deep" />
      </Plate>
    </>
  )
}

function Disc({ y, cls }: { y: number; cls: string }) {
  return (
    <>
      <rect x="34" y={y} width="52" height="13" className={cls} />
      <ellipse cx="60" cy={y + 13} rx="26" ry="7" className={cls} />
      <ellipse cx="60" cy={y} rx="26" ry="7" className="rg-st-light" />
    </>
  )
}

function Database({ on, t }: SceneProps) {
  return (
    <>
      <Plate on={on} t={t} dy={-18} delay={0.1}>
        <Disc y={46} cls="rg-st-core" />
      </Plate>
      <Plate on={on} t={t} dy={0} delay={0.05}>
        <Disc y={62} cls="rg-st-core" />
      </Plate>
      <Plate on={on} t={t} dy={14}>
        <Disc y={78} cls="rg-st-deep" />
      </Plate>
    </>
  )
}

function Unit({ y, cls }: { y: number; cls: string }) {
  return (
    <>
      <rect x="28" y={y} width="64" height="16" rx="5" className={cls} />
      <circle cx="37" cy={y + 8} r="3.2" className="rg-st-hi" />
      <rect x="68" y={y + 6} width="16" height="3" rx="1.5" className="rg-st-hi" />
    </>
  )
}

function Server({ on, t }: SceneProps) {
  return (
    <>
      <Plate on={on} t={t} dy={-22} delay={0.1}>
        <Unit y={44} cls="rg-st-core" />
      </Plate>
      <Plate on={on} t={t} dy={0} delay={0.05}>
        <Unit y={62} cls="rg-st-deep" />
      </Plate>
      <Plate on={on} t={t} dy={16}>
        <Unit y={80} cls="rg-st-core" />
      </Plate>
    </>
  )
}

function Browser({ on, t }: SceneProps) {
  return (
    <>
      <Plate on={on} t={t} dy={-22} delay={0.1}>
        <rect x="24" y="36" width="72" height="15" rx="7.5" className="rg-st-deep" />
        <circle cx="34" cy="43.5" r="3" className="rg-st-hi" />
        <circle cx="43" cy="43.5" r="3" className="rg-st-hi" />
        <circle cx="52" cy="43.5" r="3" className="rg-st-hi" />
      </Plate>
      <Plate on={on} t={t} dy={0} delay={0.05}>
        <rect x="24" y="54" width="72" height="22" rx="7" className="rg-st-core" />
      </Plate>
      <Plate on={on} t={t} dy={16}>
        <rect x="24" y="79" width="72" height="15" rx="7" className="rg-st-pale" />
      </Plate>
    </>
  )
}

function Cards({ on, t }: SceneProps) {
  /**
   * The only scene whose layers are offset even when closed. A shut deck of
   * identical rects paints as one rect, so without the offset the resting
   * frame is an unreadable blob - and the resting frame is what a reader
   * sees first. The fan then widens an offset that is already legible.
   */
  const fan = (rotate: number, delay: number) => ({
    style: {
      transformBox: "fill-box" as const,
      transformOrigin: "center bottom" as const,
    },
    animate: { rotate: on ? rotate : 0 },
    transition: { ...t, delay: on ? delay : delay * 0.5 },
  })

  return (
    <>
      <motion.rect
        x="32"
        y="30"
        width="42"
        height="52"
        rx="9"
        className="rg-st-light"
        {...fan(-20, 0.1)}
      />
      <motion.rect
        x="39"
        y="34"
        width="42"
        height="52"
        rx="9"
        className="rg-st-core"
        {...fan(0, 0.05)}
      />
      <motion.rect
        x="46"
        y="38"
        width="42"
        height="52"
        rx="9"
        className="rg-st-deep"
        {...fan(20, 0)}
      />
    </>
  )
}

function Cloud({ on, t }: SceneProps) {
  return (
    <>
      <Plate on={on} t={t} dy={-20} delay={0.1}>
        <circle cx="46" cy="40" r="13" className="rg-st-light" />
        <circle cx="62" cy="35" r="17" className="rg-st-light" />
        <circle cx="77" cy="44" r="11" className="rg-st-light" />
        <rect x="42" y="42" width="44" height="14" rx="7" className="rg-st-light" />
      </Plate>
      <Plate on={on} t={t} dy={2} delay={0.05}>
        <rect x="28" y="66" width="64" height="15" rx="7.5" className="rg-st-core" />
      </Plate>
      <Plate on={on} t={t} dy={18}>
        <rect x="28" y="84" width="64" height="15" rx="7.5" className="rg-st-deep" />
      </Plate>
    </>
  )
}

const SCENES: Record<StackScene, (p: SceneProps) => React.ReactElement> = {
  layers: Layers,
  database: Database,
  server: Server,
  browser: Browser,
  cards: Cards,
  cloud: Cloud,
}

const LABELS: Record<StackScene, string> = {
  layers: "Three plates separating into an exploded stack",
  database: "Three database discs pulling apart",
  server: "Rack units separating from one another",
  browser: "A browser window separating into chrome and content",
  cards: "A deck of cards fanning open",
  cloud: "A cloud lifting off the layers beneath it",
}

export function StackIllustration({
  scene = "layers",
  play = "loop",
  size = 120,
  period = 1800,
  label,
  className,
}: StackIllustrationProps) {
  const reduce = useReducedMotion()
  const [beat, setBeat] = React.useState(0)
  const [hovered, setHovered] = React.useState(false)
  const [seen, setSeen] = React.useState(false)
  const ref = React.useRef<SVGSVGElement | null>(null)

  const [canHover, setCanHover] = React.useState(false)
  React.useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover)").matches)
  }, [])

  const mode: StackPlay = play === "hover" && !canHover ? "inView" : play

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
  /* Reduced motion gets the exploded frame: it shows the structure, which is
     what the drawing is about. A closed stack is just a rounded rectangle. */
  const on = reduce ? true : value % 2 === 1
  const Scene = SCENES[scene]

  return (
    <svg
      ref={ref}
      className={["rg-still", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? LABELS[scene]}
      onPointerEnter={mode === "hover" ? () => setHovered(true) : undefined}
      onPointerLeave={mode === "hover" ? () => setHovered(false) : undefined}
    >
      <Scene on={on} t={reduce ? STILL : LIFT.lift} />
    </svg>
  )
}

export default StackIllustration
