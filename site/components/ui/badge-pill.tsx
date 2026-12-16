"use client"

import * as React from "react"
import "./badge-pill.css"
import { motion, useReducedMotion } from "motion/react"

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info"
export type BadgeIconKind = "shield" | "spark" | "clock" | "check"

export interface BadgePillProps {
  label: string
  tone?: BadgeTone
  dot?: boolean
  pulse?: boolean
  icon?: BadgeIconKind
  onDismiss?: () => void
  className?: string
}

const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

function renderIcon(icon: BadgeIconKind) {
  if (icon === "check") {
    return (
      <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
        <path d="M3.5 8.5 L6.6 11.4 L12.5 4.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (icon === "shield") {
    return (
      <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
        <path d="M8 2 L12.5 3.8 V7.5 C12.5 10.6 10.6 12.8 8 13.8 C5.4 12.8 3.5 10.6 3.5 7.5 V3.8 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    )
  }
  if (icon === "clock") {
    return (
      <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 5 V8.2 L10.2 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
      <path d="M8 2 L9.5 6.5 L14 8 L9.5 9.5 L8 14 L6.5 9.5 L2 8 L6.5 6.5 Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  )
}

export function BadgePill({
  label,
  tone = "neutral",
  dot = false,
  pulse = false,
  icon,
  onDismiss,
  className = "",
}: BadgePillProps) {
  const reduce = useReducedMotion()

  return (
    <motion.span
      className={`rg-bdg ${className}`}
      data-tone={tone}
      data-pulse={pulse && !reduce ? "on" : undefined}
      whileHover={reduce ? undefined : { y: -1 }}
      transition={PRESS}
    >
      {dot && <span className="rg-bdg__dot" aria-hidden="true" />}
      {icon && <span className="rg-bdg__icon">{renderIcon(icon)}</span>}
      <span className="rg-bdg__label">{label}</span>
      {onDismiss && (
        <button
          type="button"
          className="rg-bdg__close"
          onClick={onDismiss}
          aria-label={`Remove ${label}`}
        >
          ×
        </button>
      )}
    </motion.span>
  )
}
