"use client"

import * as React from "react"
import "./submit-morph.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Spinner } from "./spinner"

export type SubmitStatus = "idle" | "loading" | "success" | "error"

export interface SubmitMorphProps {
  status?: SubmitStatus
  children?: React.ReactNode
  successLabel?: string
  errorLabel?: string
  /** Hide the label while loading, collapsing the button to a circle. */
  collapse?: boolean
  /** Corner radius in px. Set inline so the layout animation can scale-correct it. */
  radius?: number
  type?: "button" | "submit"
  disabled?: boolean
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  className?: string
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true">
      <path
        className="rg-sub__draw"
        d="M4.2 10.6 L8.3 14.5 L15.8 5.9"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Cross() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true">
      <path
        className="rg-sub__draw"
        d="M6 6 L14 14 M14 6 L6 14"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SubmitMorph({
  status = "idle",
  children = "Submit",
  successLabel = "Done",
  errorLabel = "Failed",
  collapse = true,
  radius = 11,
  type = "button",
  disabled = false,
  onClick,
  className = "",
}: SubmitMorphProps) {
  const reduce = useReducedMotion()
  const busy = status === "loading"
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 500, damping: 34, mass: 0.65 }

  const body =
    status === "loading" ? (
      <>
        <Spinner size={18} variant="comet" tone="current" />
        {!collapse && <span className="rg-sub__label">{children}</span>}
      </>
    ) : status === "success" ? (
      <>
        <Check />
        <span className="rg-sub__label">{successLabel}</span>
      </>
    ) : status === "error" ? (
      <>
        <Cross />
        <span className="rg-sub__label">{errorLabel}</span>
      </>
    ) : (
      <span className="rg-sub__label">{children}</span>
    )

  return (
    <motion.button
      type={type}
      layout={reduce ? false : true}
      animate={status === "error" ? { x: [0, -5, 4, -3, 2, 0] } : { x: 0 }}
      whileTap={reduce || busy ? undefined : { scale: 0.97 }}
      transition={
        reduce
          ? { duration: 0 }
          : { layout: spring, x: { duration: 0.34, ease: "easeInOut" }, scale: { duration: 0.1 } }
      }
      className={`rg-sub ${className}`}
      style={{ borderRadius: busy ? 999 : radius }}
      data-status={status}
      data-shake={status === "error" ? "on" : undefined}
      disabled={disabled || busy || status === "success"}
      aria-busy={busy}
      aria-live="polite"
      onClick={onClick}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={status}
          className="rg-sub__body"
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={reduce ? { duration: 0 } : { duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
        >
          {body}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}

export default SubmitMorph
