"use client"

import * as React from "react"
import "./animated-button.css"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react"

export type AnimatedButtonVariant = "shimmer" | "magnetic" | "ripple" | "gradient-border" | "loading"

export interface AnimatedButtonProps {
  children: React.ReactNode
  /** Visual interaction style. Defaults to "shimmer". */
  variant?: AnimatedButtonVariant
  /** Morph label into a spinner state (primarily for variant="loading"). */
  loading?: boolean
  /** Accessible label override when loading. */
  loadingLabel?: React.ReactNode
  disabled?: boolean
  type?: "button" | "submit" | "reset"
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  className?: string
}

interface RippleWave {
  id: number
  x: number
  y: number
  size: number
}

const INSTANT = { duration: 0 } as const
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const MAG = { stiffness: 260, damping: 18, mass: 0.35 } as const
const SWAP = { type: "spring" as const, duration: 0.38, bounce: 0.14 }

export function AnimatedButton({
  children,
  variant = "shimmer",
  loading = false,
  loadingLabel = "Working…",
  disabled = false,
  type = "button",
  onClick,
  className = "",
}: AnimatedButtonProps) {
  const reduce = useReducedMotion()
  const btnRef = React.useRef<HTMLButtonElement | null>(null)
  const [ripples, setRipples] = React.useState<RippleWave[]>([])
  const nextRippleId = React.useRef(0)

  const magX = useMotionValue(0)
  const magY = useMotionValue(0)
  const smoothX = useSpring(magX, MAG)
  const smoothY = useSpring(magY, MAG)

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (variant !== "magnetic" || reduce || disabled || !btnRef.current) return
    const rect = btnRef.current.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    magX.set(Math.max(-9, Math.min(9, dx * 0.24)))
    magY.set(Math.max(-6, Math.min(6, dy * 0.24)))
  }

  const handleMouseLeave = () => {
    magX.set(0)
    magY.set(0)
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (variant === "ripple" && !reduce && !disabled && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      const size = Math.max(rect.width, rect.height) * 1.9
      const x = e.clientX === 0 && e.clientY === 0 ? rect.width / 2 : e.clientX - rect.left
      const y = e.clientX === 0 && e.clientY === 0 ? rect.height / 2 : e.clientY - rect.top
      const id = ++nextRippleId.current
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }])
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 620)
    }
    onClick?.(e)
  }

  const isBusy = loading

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`rg-ab rg-ab--${variant} ${className}`}
      data-loading={isBusy ? "on" : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={variant === "magnetic" && !reduce ? { x: smoothX, y: smoothY } : undefined}
      whileTap={reduce || disabled || isBusy ? undefined : { scale: 0.96 }}
      transition={PRESS}
    >
      {variant === "shimmer" && !reduce && (
        <span className="rg-ab__shimmer" aria-hidden="true" />
      )}

      {variant === "gradient-border" && (
        <span className="rg-ab__ring" aria-hidden="true" />
      )}

      {variant === "ripple" && (
        <span className="rg-ab__ripples" aria-hidden="true">
          <AnimatePresence>
            {ripples.map((r) => (
              <motion.span
                key={r.id}
                className="rg-ab__wave"
                style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
                initial={{ scale: 0, opacity: 0.45 }}
                animate={{ scale: 1, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
          </AnimatePresence>
        </span>
      )}

      <span className="rg-ab__content">
        <AnimatePresence mode="popLayout" initial={false}>
          {isBusy ? (
            <motion.span
              key="loading"
              className="rg-ab__swap"
              initial={reduce ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { y: -6, opacity: 0, filter: "blur(4px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              <svg className="rg-ab__spin" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" />
                <path d="M8 2.5A5.5 5.5 0 0 1 13.5 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span>{loadingLabel}</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              className="rg-ab__swap"
              initial={reduce ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { y: -6, opacity: 0, filter: "blur(4px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              {children}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  )
}

export default AnimatedButton
