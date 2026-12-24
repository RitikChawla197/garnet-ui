"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import "./reel-illustration.css"

export type ReelName = "ship" | "signup" | "incident" | "sync"
export type ReelPlay = "loop" | "inView" | "hover"

export interface ReelIllustrationProps {
  reel?: ReelName
  play?: ReelPlay
  size?: number
  /** Milliseconds each act holds before the reel advances. */
  beat?: number
  label?: string
  className?: string
}

/**
 * The others on this shelf are a single idea that loops. A reel is a short
 * film: four acts that run in order, hold, and start again, with a progress
 * bar and a caption so it reads as a sequence rather than a fidget. The
 * canvas is 16:10 instead of square for the same reason - it should look
 * like something you watch.
 */
const SPRING: Transition = { type: "spring", stiffness: 260, damping: 24, mass: 0.9 }
const STILL: Transition = { duration: 0 }

interface ReelProps {
  act: number
  t: Transition
}

const FILL = { transformBox: "fill-box", transformOrigin: "center" } as React.CSSProperties

function Ship({ act, t }: ReelProps) {
  const X = [22, 64, 106, 148]
  return (
    <>
      <rect x="22" y="54" width="126" height="4" rx="2" className="rg-rl-pale" />
      {X.map((x, i) => (
        <motion.circle
          key={x}
          cx={x}
          cy="56"
          r="9"
          style={FILL}
          className={i <= act ? "rg-rl-core" : "rg-rl-pale"}
          animate={{ scale: i === act ? 1.25 : 1 }}
          transition={t}
        />
      ))}
      <motion.g animate={{ x: X[act] - 22, y: act === 3 ? -12 : 0 }} transition={t}>
        <rect x="12" y="20" width="20" height="20" rx="6" className="rg-rl-deep" />
        <motion.path
          d="M17 30 L21 34 L28 26"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="rg-rl-stroke-hi"
          animate={{ opacity: act === 3 ? 1 : 0 }}
          transition={t}
        />
      </motion.g>
    </>
  )
}

function Signup({ act, t }: ReelProps) {
  return (
    <>
      <rect x="38" y="10" width="84" height="64" rx="11" className="rg-rl-pale" />
      {[24, 38, 52].map((y, i) => (
        <motion.rect
          key={y}
          x="50"
          y={y}
          width="60"
          height="9"
          rx="4.5"
          className="rg-rl-core"
          style={{ ...FILL, transformOrigin: "left center" }}
          animate={{ scaleX: act >= 1 ? 1 : 0.12, opacity: act >= 1 ? 1 : 0.35 }}
          transition={{ ...t, delay: i * 0.08 }}
        />
      ))}
      <motion.circle
        cx="80"
        cy="42"
        r="16"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="34 70"
        className="rg-rl-stroke-deep rg-rl-spin"
        style={FILL}
        animate={{ opacity: act === 2 ? 1 : 0, scale: act === 2 ? 1 : 0.6 }}
        transition={t}
      />
      <motion.g style={FILL} animate={{ scale: act === 3 ? 1 : 0 }} transition={t}>
        <circle cx="80" cy="42" r="18" className="rg-rl-deep" />
        <path
          d="M72 42 L78 48 L89 36"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="rg-rl-stroke-hi"
        />
      </motion.g>
    </>
  )
}

function Incident({ act, t }: ReelProps) {
  /* Same command structure in every act, which is what lets the path tween
     between them instead of snapping. */
  const D = [
    "M20 56 L52 56 L80 56 L108 56 L146 56",
    "M20 56 L52 54 L80 18 L108 50 L146 56",
    "M20 56 L52 54 L80 18 L108 50 L146 56",
    "M20 56 L52 56 L80 52 L108 56 L146 56",
  ]
  return (
    <>
      <rect x="20" y="70" width="126" height="3" rx="1.5" className="rg-rl-pale" />
      <motion.path
        d={D[act]}
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="rg-rl-stroke-core"
        animate={{ d: D[act] }}
        transition={t}
      />
      <motion.circle
        cx="80"
        cy="18"
        r="7"
        className="rg-rl-deep"
        style={FILL}
        animate={{ scale: act === 1 || act === 2 ? 1 : 0 }}
        transition={t}
      />
      <motion.g style={FILL} animate={{ scale: act === 2 ? 1 : 0, x: act === 2 ? 0 : 10 }} transition={t}>
        <circle cx="104" cy="30" r="12" fill="none" strokeWidth="4" className="rg-rl-stroke-deep" />
        <path d="M113 39 L122 48" fill="none" strokeWidth="4.5" strokeLinecap="round" className="rg-rl-stroke-deep" />
      </motion.g>
      <motion.g style={FILL} animate={{ scale: act === 3 ? 1 : 0 }} transition={t}>
        <circle cx="128" cy="30" r="13" className="rg-rl-core" />
        <path
          d="M122 30 L127 35 L135 24"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="rg-rl-stroke-hi"
        />
      </motion.g>
    </>
  )
}

function Sync({ act, t }: ReelProps) {
  const rows = [18, 36, 54]
  return (
    <>
      {rows.map((y) => (
        <rect key={`l${y}`} x="20" y={y} width="42" height="14" rx="5" className="rg-rl-core" />
      ))}
      {rows.map((y) => (
        <rect key={`s${y}`} x="104" y={y} width="42" height="14" rx="5" className="rg-rl-pale" />
      ))}
      {rows.map((y, i) => (
        <motion.rect
          key={`m${y}`}
          x="20"
          y={y}
          width="42"
          height="14"
          rx="5"
          className="rg-rl-deep"
          animate={{ x: act > i ? 84 : 0, opacity: act > i ? 1 : 0 }}
          transition={{ ...t, delay: i * 0.05 }}
        />
      ))}
      <motion.g style={FILL} animate={{ scale: act === 3 ? 1 : 0 }} transition={t}>
        <circle cx="83" cy="38" r="13" className="rg-rl-core" />
        <path
          d="M77 38 L82 43 L90 32"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="rg-rl-stroke-hi"
        />
      </motion.g>
    </>
  )
}

const REELS: Record<
  ReelName,
  { acts: string[]; render: (p: ReelProps) => React.ReactElement; label: string }
> = {
  ship: {
    acts: ["Commit", "Build", "Test", "Live"],
    render: Ship,
    label: "A build moving along a pipeline from commit to live",
  },
  signup: {
    acts: ["Empty", "Filled", "Verifying", "Welcome"],
    render: Signup,
    label: "A sign-up form filling in, verifying, then confirming",
  },
  incident: {
    acts: ["Healthy", "Alert", "Triage", "Resolved"],
    render: Incident,
    label: "A metric spiking, being investigated, and recovering",
  },
  sync: {
    acts: ["Local", "Sending", "Merging", "Synced"],
    render: Sync,
    label: "Records moving across until both sides match",
  },
}

export function ReelIllustration({
  reel = "ship",
  play = "loop",
  size = 120,
  beat = 1500,
  label,
  className,
}: ReelIllustrationProps) {
  const reduce = useReducedMotion()
  const spec = REELS[reel]
  const ref = React.useRef<SVGSVGElement | null>(null)
  const [act, setAct] = React.useState(0)
  const [onScreen, setOnScreen] = React.useState(true)
  const [seen, setSeen] = React.useState(false)
  const [hovered, setHovered] = React.useState(false)

  const [canHover, setCanHover] = React.useState(false)
  React.useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover)").matches)
  }, [])

  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        const vis = Boolean(entries[0]?.isIntersecting)
        setOnScreen(vis)
        if (vis) setSeen(true)
      },
      { rootMargin: "80px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const mode: ReelPlay = play === "hover" && !canHover ? "inView" : play
  const running =
    onScreen && (mode === "loop" ? true : mode === "hover" ? hovered : seen)

  React.useEffect(() => {
    if (reduce || !running) return
    const id = window.setInterval(() => setAct((a) => (a + 1) % spec.acts.length), beat)
    return () => window.clearInterval(id)
  }, [reduce, running, beat, spec.acts.length])

  /* Reduced motion holds on the last act: a finished reel is the frame that
     actually says what happened. */
  const shown = reduce ? spec.acts.length - 1 : act
  const t = reduce ? STILL : SPRING
  const Body = spec.render

  return (
    <svg
      ref={ref}
      className={["rg-reel", className].filter(Boolean).join(" ")}
      width={size * 1.6}
      height={size}
      viewBox="0 0 160 100"
      role="img"
      aria-label={`${label ?? spec.label}. Act ${shown + 1} of ${spec.acts.length}: ${spec.acts[shown]}`}
      onPointerEnter={mode === "hover" ? () => setHovered(true) : undefined}
      onPointerLeave={mode === "hover" ? () => setHovered(false) : undefined}
    >
      <Body act={shown} t={t} />

      <rect x="20" y="86" width="126" height="3" rx="1.5" className="rg-rl-pale" />
      <motion.rect
        x="20"
        y="86"
        height="3"
        rx="1.5"
        className="rg-rl-core"
        animate={{ width: ((shown + 1) / spec.acts.length) * 126 }}
        transition={t}
      />
      <text x="20" y="80" className="rg-rl-cap">
        {spec.acts[shown]}
      </text>
    </svg>
  )
}

export default ReelIllustration
