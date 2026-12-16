"use client"

import * as React from "react"
import "./input-field.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type InputFieldState = "default" | "valid" | "error"

export interface InputFieldProps {
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  prefix?: string
  suffix?: string
  type?: "text" | "email" | "password" | "url"
  state?: InputFieldState
  helperText?: string
  errorText?: string
  clearable?: boolean
  disabled?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.28, bounce: 0.12 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function InputField({
  label,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  placeholder,
  prefix,
  suffix,
  type = "text",
  state = "default",
  helperText,
  errorText,
  clearable = true,
  disabled = false,
  className = "",
}: InputFieldProps) {
  const reduce = useReducedMotion()
  const inputId = React.useId()
  const [internalVal, setInternalVal] = React.useState(defaultValue)
  const [focused, setFocused] = React.useState(false)
  const [showPass, setShowPass] = React.useState(false)

  const val = controlledValue !== undefined ? controlledValue : internalVal
  const floated = focused || val.length > 0 || Boolean(prefix)
  const resolvedType = type === "password" && showPass ? "text" : type
  const statusMsg = state === "error" ? errorText : helperText

  const setVal = (next: string) => {
    if (controlledValue === undefined) setInternalVal(next)
    onValueChange?.(next)
  }

  return (
    <div
      className={`rg-inp ${className}`}
      data-state={state}
      data-focused={focused ? "on" : undefined}
      data-disabled={disabled ? "on" : undefined}
    >
      <motion.div
        className="rg-inp__box"
        animate={
          state === "error" && !reduce
            ? { x: [0, -4, 4, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28 }}
      >
        {prefix && <span className="rg-inp__affix rg-inp__affix--pre">{prefix}</span>}

        <div className="rg-inp__mid">
          <label
            htmlFor={inputId}
            className="rg-inp__label"
            data-floated={floated ? "on" : undefined}
          >
            {label}
          </label>
          <input
            id={inputId}
            type={resolvedType}
            className="rg-inp__control"
            value={val}
            disabled={disabled}
            placeholder={floated ? placeholder : ""}
            aria-invalid={state === "error"}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => setVal(e.target.value)}
          />
        </div>

        <div className="rg-inp__trail">
          {type === "password" && (
            <button
              type="button"
              className="rg-inp__icon-btn"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? "Hide" : "Show"}
            </button>
          )}
          {clearable && val.length > 0 && !disabled && (
            <button
              type="button"
              className="rg-inp__clear"
              onClick={() => setVal("")}
              aria-label="Clear input"
            >
              ×
            </button>
          )}
          {state === "valid" && (
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" className="rg-inp__ok" aria-hidden="true">
              <motion.path
                d="M3.5 8.2 L6.6 11.2 L12.5 4.8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={reduce ? INSTANT : { duration: 0.22, ease: EASE_OUT }}
              />
            </svg>
          )}
          {suffix && <span className="rg-inp__affix rg-inp__affix--suf">{suffix}</span>}
        </div>
      </motion.div>

      <AnimatePresence mode="popLayout" initial={false}>
        {statusMsg && (
          <motion.p
            key={`${state}-${statusMsg}`}
            className="rg-inp__msg"
            data-state={state}
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {statusMsg}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
