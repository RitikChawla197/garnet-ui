"use client"

import * as React from "react"
import "./liquid-button.css"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type Variants } from "motion/react"

export type LiquidButtonVariant = "accent" | "obsidian"

export interface LiquidButtonProps {
  /** Button label shown when children are omitted. */
  label?: string
  children?: React.ReactNode
  /** Visual surface treatment: primary Garnet accent or tactile obsidian neutral. */
  variant?: LiquidButtonVariant
  /** Force liquid droplet motion even without pointer hover. */
  dripping?: boolean
  disabled?: boolean
  type?: "button" | "submit" | "reset"
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.42, bounce: 0.14 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 18, mass: 0.5 }
const TRACK = { stiffness: 320, damping: 24, mass: 0.4 } as const

function dropVariants(duration: number, delay: number, fallDistance: number): Variants {
  return {
    rest: { y: 0, scale: 0, opacity: 0, transition: { duration: 0.18, ease: "easeOut" } },
    active: {
      y: [0, 4, 13, 22, fallDistance * 0.74, fallDistance],
      scale: [0, 1.1, 0.96, 1, 0.84, 0],
      scaleX: [0.8, 1.34, 0.7, 1.12, 0.92, 0.6],
      scaleY: [0.8, 0.72, 1.48, 0.92, 1.08, 0.6],
      opacity: [0, 1, 1, 1, 0.85, 0],
      transition: {
        duration,
        delay,
        repeat: Infinity,
        ease: ["easeOut", "easeInOut", "easeIn", "easeIn", "easeIn"],
        times: [0, 0.22, 0.48, 0.62, 0.84, 1],
      },
    },
  }
}

export function LiquidButton({
  label = "Hover me",
  children,
  variant = "accent",
  dripping = false,
  disabled = false,
  type = "button",
  onClick,
  className = "",
}: LiquidButtonProps) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const rawId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const filterId = `rg-goo-${rawId}`
  const reduce = useReducedMotion()
  const [hovered, setHovered] = React.useState(false)

  const mouseX = useMotionValue(0)
  const smoothX = useSpring(mouseX, TRACK)
  const cursorPct = useMotionValue(50)
  const smoothPct = useSpring(cursorPct, TRACK)
  const dropLeft = useTransform(smoothPct, (p) => `${p}%`)
  const sheenX = useTransform(smoothX, [-120, 120], [-28, 28])
  const driftA = useTransform(smoothX, [-120, 120], [-4.5, 4.5])
  const driftB = useTransform(smoothX, [-120, 120], [-6.5, 6.5])
  const driftC = useTransform(smoothX, [-120, 120], [-4, 4])

  const track = (clientX: number) => {
    const el = wrapRef.current
    if (!el || reduce) return
    const rect = el.getBoundingClientRect()
    const rel = clientX - rect.left
    mouseX.set(rel - rect.width / 2)
    cursorPct.set(Math.max(18, Math.min(82, (rel / rect.width) * 100)))
  }

  const stop = () => {
    setHovered(false)
    mouseX.set(0)
    cursorPct.set(50)
  }

  const state = !reduce && !disabled && (dripping || hovered) ? "active" : "rest"
  const content = children ?? label
  const swapKey = typeof content === "string" || typeof content === "number" ? String(content) : "custom"

  return (
    <div
      ref={wrapRef}
      className={`rg-lb rg-lb--${variant} ${className}`}
      onMouseMove={(e) => track(e.clientX)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={stop}
      onTouchStart={(e) => {
        setHovered(true)
        if (e.touches[0]) track(e.touches[0].clientX)
      }}
      onTouchMove={(e) => e.touches[0] && track(e.touches[0].clientX)}
      onTouchEnd={stop}
      onTouchCancel={stop}
    >
      <svg className="rg-lb__defs" aria-hidden="true">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB" x="-25%" y="-15%" width="150%" height="260%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.8" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <motion.button
        type={type}
        disabled={disabled}
        onClick={onClick}
        className="rg-lb__btn"
        whileHover={reduce || disabled ? undefined : { scale: 1.02 }}
        whileTap={reduce || disabled ? undefined : { scale: 0.96 }}
        transition={PRESS}
      >
        <div className="rg-lb__goo" style={reduce ? undefined : { filter: `url(#${filterId})` }}>
          <div className="rg-lb__pill">
            <span className="rg-lb__ghost" aria-hidden="true">{content}</span>
            <motion.span
              className="rg-lb__sheen"
              style={reduce ? undefined : { x: sheenX }}
              aria-hidden="true"
            />
          </div>

          <motion.span
            className="rg-lb__drop rg-lb__drop--sm"
            style={{ left: "18%", x: driftA }}
            initial="rest"
            animate={state}
            variants={dropVariants(1.25, 0.05, 36)}
            aria-hidden="true"
          />
          <motion.span
            className="rg-lb__drop rg-lb__drop--md"
            style={{ left: "42%", x: driftB }}
            initial="rest"
            animate={state}
            variants={dropVariants(1.4, 0.45, 40)}
            aria-hidden="true"
          />
          <motion.span
            className="rg-lb__drop rg-lb__drop--sm"
            style={{ left: "78%", x: driftC }}
            initial="rest"
            animate={state}
            variants={dropVariants(1.2, 0.75, 34)}
            aria-hidden="true"
          />
          <motion.span
            className="rg-lb__drop rg-lb__drop--track"
            style={{ left: dropLeft }}
            initial="rest"
            animate={state}
            variants={dropVariants(1.3, 0.12, 38)}
            aria-hidden="true"
          />
        </div>

        <span className="rg-lb__label">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={swapKey}
              className="rg-lb__label-in"
              initial={reduce ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
              animate={{
                y: 0,
                opacity: 1,
                filter: "blur(0px)",
                transition: reduce ? INSTANT : SWAP,
              }}
              exit={
                reduce
                  ? { opacity: 0, transition: INSTANT }
                  : { y: -6, opacity: 0, filter: "blur(4px)", transition: { duration: 0.14 } }
              }
            >
              {content}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>
    </div>
  )
}

export default LiquidButton
