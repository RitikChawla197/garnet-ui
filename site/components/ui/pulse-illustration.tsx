"use client"

import * as React from "react"
import "./pulse-illustration.css"

export type PulseScene =
  | "spinner"
  | "ripple"
  | "radar"
  | "equalizer"
  | "breathe"
  | "typing"

export type PulsePlay = "loop" | "inView" | "hover"

export interface PulseIllustrationProps {
  scene?: PulseScene
  play?: PulsePlay
  size?: number
  label?: string
  className?: string
}

/**
 * The only set here with no JavaScript animation at all. Everything else on
 * this shelf has discrete states - a beat to toggle, a stroke to draw, a
 * pointer to answer - and needs physics to move between them. These never
 * arrive anywhere: they are states a product sits in. A continuous loop
 * wants a keyframe and a duration, not a spring, and CSS runs it on the
 * compositor without touching the main thread, which matters when a gallery
 * shows two dozen illustrations at once.
 */

const SCENES: Record<PulseScene, React.ReactElement> = {
  spinner: (
    <>
      <circle cx="60" cy="60" r="34" fill="none" strokeWidth="12" className="rg-pu-stroke-pale" />
      <circle
        cx="60"
        cy="60"
        r="34"
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
        /* Circumference at r=34 is 213.6, so 68 draws just under a third. */
        strokeDasharray="68 146"
        className="rg-pu-stroke-core rg-pu-spin"
      />
    </>
  ),
  ripple: (
    <>
      {[0, 0.6, 1.2].map((d) => (
        <circle
          key={d}
          cx="60"
          cy="60"
          r="18"
          fill="none"
          strokeWidth="5"
          className="rg-pu-stroke-light rg-pu-ring"
          style={{ animationDelay: `${d}s` }}
        />
      ))}
      <circle cx="60" cy="60" r="13" className="rg-pu-core" />
    </>
  ),
  radar: (
    <>
      <circle cx="60" cy="60" r="38" fill="none" strokeWidth="3" className="rg-pu-stroke-pale" />
      <circle cx="60" cy="60" r="24" fill="none" strokeWidth="2.5" className="rg-pu-stroke-pale" />
      <circle cx="60" cy="60" r="10" fill="none" strokeWidth="2.5" className="rg-pu-stroke-pale" />
      <path d="M60 60 L60 22 A38 38 0 0 1 87 33 Z" className="rg-pu-core rg-pu-sweep" />
      <circle cx="78" cy="42" r="4.5" className="rg-pu-core rg-pu-blip" style={{ animationDelay: "0.35s" }} />
      <circle cx="43" cy="75" r="4" className="rg-pu-core rg-pu-blip" style={{ animationDelay: "1.5s" }} />
      <circle cx="60" cy="60" r="4.5" className="rg-pu-deep" />
    </>
  ),
  equalizer: (
    <>
      <rect x="12" y="99" width="96" height="5" rx="2.5" className="rg-pu-pale" />
      {[
        { x: 16, d: "0.72s", t: "0s" },
        { x: 35, d: "0.56s", t: "0.11s" },
        { x: 54, d: "0.86s", t: "0.04s" },
        { x: 73, d: "0.64s", t: "0.17s" },
        { x: 92, d: "0.78s", t: "0.08s" },
      ].map((b) => (
        <rect
          key={b.x}
          x={b.x}
          y="36"
          width="13"
          height="60"
          rx="6.5"
          className="rg-pu-core rg-pu-bar"
          /* Deliberately unrelated durations. Five bars on one duration beat
             in lockstep, which reads as a loading bar, not as sound. */
          style={{ animationDuration: b.d, animationDelay: b.t }}
        />
      ))}
    </>
  ),
  breathe: (
    <>
      <rect
        x="36"
        y="36"
        width="48"
        height="48"
        rx="15"
        fill="none"
        strokeWidth="4"
        className="rg-pu-stroke-light rg-pu-halo"
      />
      <rect x="36" y="36" width="48" height="48" rx="15" className="rg-pu-core rg-pu-breathe" />
      <circle cx="60" cy="60" r="7" className="rg-pu-hi rg-pu-breathe" style={{ animationDelay: "0.25s" }} />
    </>
  ),
  typing: (
    <>
      <rect x="16" y="36" width="88" height="46" rx="17" className="rg-pu-pale" />
      <path d="M34 80 L30 94 L48 82 Z" className="rg-pu-pale" />
      {[40, 60, 80].map((cx, i) => (
        <circle
          key={cx}
          cx={cx}
          cy="59"
          r="8"
          className="rg-pu-core rg-pu-dot"
          style={{ animationDelay: `${i * 0.16}s` }}
        />
      ))}
    </>
  ),
}

const LABELS: Record<PulseScene, string> = {
  spinner: "An arc turning steadily around a track",
  ripple: "Rings expanding outward from a point, over and over",
  radar: "A sweep arm turning over rings, lighting blips as it passes",
  equalizer: "Five bars rising and falling at their own rates",
  breathe: "A rounded square swelling and shrinking slowly",
  typing: "Three dots rising in turn inside a speech bubble",
}

export function PulseIllustration({
  scene = "spinner",
  play = "loop",
  size = 120,
  label,
  className,
}: PulseIllustrationProps) {
  const ref = React.useRef<SVGSVGElement | null>(null)
  const [onScreen, setOnScreen] = React.useState(true)
  const [seen, setSeen] = React.useState(false)
  const [hovered, setHovered] = React.useState(false)

  /* Decided in an effect, never during render: it differs between server
     and client and would break hydration. */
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

  const mode: PulsePlay = play === "hover" && !canHover ? "inView" : play
  /* Off screen is always paused: a gallery should not animate what nobody
     is looking at, however cheap each loop is on its own. */
  const running =
    onScreen && (mode === "loop" ? true : mode === "hover" ? hovered : seen)

  return (
    <svg
      ref={ref}
      className={["rg-puls", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? LABELS[scene]}
      data-run={running ? "" : undefined}
      onPointerEnter={mode === "hover" ? () => setHovered(true) : undefined}
      onPointerLeave={mode === "hover" ? () => setHovered(false) : undefined}
    >
      {SCENES[scene]}
    </svg>
  )
}

export default PulseIllustration
