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
  /**
   * Form plumbing. Without a name the field cannot be submitted, and
   * without an autocomplete token the browser cannot fill it — both are
   * required for this to be usable in a real checkout or sign-up.
   */
  name?: string
  id?: string
  required?: boolean
  autoComplete?: string
  inputMode?: React.ComponentProps<"input">["inputMode"]
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.24, bounce: 0.08 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1.5 8s2.4-4 6.5-4 6.5 4 6.5 4-2.4 4-6.5 4-6.5-4-6.5-4Z" />
      <circle cx="8" cy="8" r="1.8" />
      {!open && <path d="M2.5 13.5 13.5 2.5" />}
    </svg>
  )
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <path d="M4.5 4.5 11.5 11.5 M11.5 4.5 4.5 11.5" />
    </svg>
  )
}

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
  name,
  id,
  required,
  autoComplete,
  inputMode,
  className = "",
}: InputFieldProps) {
  const reduce = useReducedMotion()
  const autoInputId = React.useId()
  const inputId = id ?? autoInputId
  const msgId = React.useId()
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [internalVal, setInternalVal] = React.useState(defaultValue)
  const [focused, setFocused] = React.useState(false)
  const [showPass, setShowPass] = React.useState(false)

  const val = controlledValue !== undefined ? controlledValue : internalVal
  const resolvedType = type === "password" && showPass ? "text" : type
  const statusMsg = state === "error" ? errorText : helperText

  const setVal = (next: string) => {
    if (controlledValue === undefined) setInternalVal(next)
    onValueChange?.(next)
  }

  return (
    <div
      className={`rg-inp ${className}`.trim()}
      data-state={state}
      data-focused={focused ? "on" : undefined}
      data-disabled={disabled ? "on" : undefined}
    >
      <div className="rg-inp__label-row">
        <label htmlFor={inputId} className="rg-inp__label">
          {label}
        </label>
        {state === "valid" && (
          <span className="rg-inp__badge rg-inp__badge--valid">
            <svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true">
              <motion.path
                d="M3.2 8.4 6.5 11.5 12.8 4.8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={reduce ? INSTANT : { duration: 0.22, ease: EASE_OUT }}
              />
            </svg>
            Available
          </span>
        )}
      </div>

      <motion.div
        className="rg-inp__box"
        animate={
          state === "error" && !reduce
            ? { x: [0, -4, 4, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28 }}
      >
        {prefix && <span className="rg-inp__addon rg-inp__addon--pre">{prefix}</span>}

        <div className="rg-inp__field-wrap">
          <input
            ref={inputRef}
            id={inputId}
            type={resolvedType}
            className="rg-inp__control"
            value={val}
            name={name}
            required={required}
            autoComplete={autoComplete}
            inputMode={inputMode}
            disabled={disabled}
            placeholder={placeholder ?? "Enter value..."}
            aria-invalid={state === "error"}
            aria-describedby={statusMsg ? msgId : undefined}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => setVal(e.target.value)}
          />

          {(type === "password" || (clearable && val.length > 0 && !disabled)) && (
            <div className="rg-inp__actions">
              {clearable && val.length > 0 && !disabled && (
                <button
                  type="button"
                  className="rg-inp__icon-btn"
                  onClick={() => {
                    setVal("")
                    inputRef.current?.focus()
                  }}
                  aria-label="Clear input"
                >
                  <ClearIcon />
                </button>
              )}
              {type === "password" && (
                <button
                  type="button"
                  className="rg-inp__icon-btn"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showPass} />
                </button>
              )}
            </div>
          )}
        </div>

        {suffix && <span className="rg-inp__addon rg-inp__addon--suf">{suffix}</span>}
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        {statusMsg && (
          <motion.p
            id={msgId}
            key={`${state}-${statusMsg}`}
            className="rg-inp__msg"
            data-state={state}
            initial={reduce ? false : { opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={reduce ? INSTANT : SWAP}
          >
            {statusMsg}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default InputField
