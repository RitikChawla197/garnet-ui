"use client"

import * as React from "react"
import "./switch-toggle.css"
import { motion, useReducedMotion } from "motion/react"

export interface SwitchToggleProps {
  label?: string
  hint?: string
  checked?: boolean
  defaultChecked?: boolean
  loading?: boolean
  disabled?: boolean
  size?: "sm" | "md"
  onCheckedChange?: (checked: boolean) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const THUMB_SPRING = { type: "spring" as const, stiffness: 560, damping: 32 }

export function SwitchToggle({
  label,
  hint,
  checked: controlledChecked,
  defaultChecked = false,
  loading = false,
  disabled = false,
  size = "md",
  onCheckedChange,
  className = "",
}: SwitchToggleProps) {
  const reduce = useReducedMotion()
  const [internal, setInternal] = React.useState(defaultChecked)
  const isOn = controlledChecked !== undefined ? controlledChecked : internal

  const toggle = () => {
    if (disabled || loading) return
    const next = !isOn
    if (controlledChecked === undefined) setInternal(next)
    onCheckedChange?.(next)
  }

  return (
    <div
      className={`rg-swt ${className}`}
      data-size={size}
      data-disabled={disabled ? "on" : undefined}
    >
      {(label || hint) && (
        <div className="rg-swt__copy">
          {label && <span className="rg-swt__label">{label}</span>}
          {hint && <span className="rg-swt__hint">{hint}</span>}
        </div>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-busy={loading}
        aria-label={label ?? "Toggle switch"}
        disabled={disabled || loading}
        className="rg-swt__track"
        data-on={isOn ? "on" : undefined}
        onClick={toggle}
      >
        <motion.span
          className="rg-swt__thumb"
          layout
          transition={reduce ? INSTANT : THUMB_SPRING}
        >
          {loading && <span className="rg-swt__spin" aria-hidden="true" />}
        </motion.span>
      </button>
    </div>
  )
}
