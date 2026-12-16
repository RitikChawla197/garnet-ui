"use client"

import * as React from "react"
import "./text-animations.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type TextAnimationVariant = "split" | "scramble" | "typewriter" | "shimmer"

export interface TextAnimationsProps {
  /** Text string to animate. */
  text: string
  /** Animation style. Defaults to "split". */
  variant?: TextAnimationVariant
  /** Initial delay in seconds before starting. */
  delay?: number
  /** Duration in seconds for scramble, typewriter, or shimmer timing. */
  duration?: number
  className?: string
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+"
const SPLIT_SPRING = { type: "spring" as const, stiffness: 260, damping: 22 }

export function TextAnimations({
  text,
  variant = "split",
  delay = 0,
  duration = 0.9,
  className = "",
}: TextAnimationsProps) {
  const reduce = useReducedMotion()
  const [output, setOutput] = React.useState(text)

  React.useEffect(() => {
    if (reduce) {
      setOutput(text)
      return
    }

    if (variant === "scramble") {
      let frameId = 0
      const startAt = performance.now() + delay * 1000
      const totalMs = Math.max(300, duration * 1000)

      const tick = (now: number) => {
        if (now < startAt) {
          frameId = window.requestAnimationFrame(tick)
          return
        }
        const progress = Math.min(1, (now - startAt) / totalMs)
        const settled = Math.floor(progress * text.length)
        const next = text
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " "
            if (idx < settled) return ch
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          })
          .join("")
        setOutput(next)
        if (progress < 1) frameId = window.requestAnimationFrame(tick)
      }

      frameId = window.requestAnimationFrame(tick)
      return () => window.cancelAnimationFrame(frameId)
    }

    if (variant === "typewriter") {
      setOutput("")
      const stepMs = Math.max(22, Math.round((duration * 1000) / Math.max(1, text.length)))
      let index = 0
      let intervalId = 0
      const timeoutId = window.setTimeout(() => {
        intervalId = window.setInterval(() => {
          index += 1
          setOutput(text.slice(0, index))
          if (index >= text.length) window.clearInterval(intervalId)
        }, stepMs)
      }, delay * 1000)

      return () => {
        window.clearTimeout(timeoutId)
        window.clearInterval(intervalId)
      }
    }

    setOutput(text)
  }, [text, variant, delay, duration, reduce])

  if (variant === "split") {
    const words = text.split(" ")
    return (
      <span className={`rg-tx rg-tx--split ${className}`.trim()}>
        <AnimatePresence>
          {words.map((word, idx) => (
            <motion.span
              key={`${word}-${idx}`}
              className="rg-tx__word"
              initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(7px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { ...SPLIT_SPRING, delay: delay + idx * 0.08 }
              }
            >
              {word}
              {idx < words.length - 1 ? "\u00A0" : ""}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    )
  }

  if (variant === "shimmer") {
    return (
      <span
        className={`rg-tx rg-tx--shimmer ${className}`.trim()}
        style={{ ["--tx-dur" as string]: `${Math.max(2.6, duration * 3.4).toFixed(2)}s` }}
      >
        {text}
      </span>
    )
  }

  return (
    <span className={`rg-tx rg-tx--${variant} ${className}`.trim()}>
      <span>{output}</span>
      {variant === "typewriter" && !reduce && (
        <span className="rg-tx__caret" aria-hidden="true" />
      )}
    </span>
  )
}

export default TextAnimations
