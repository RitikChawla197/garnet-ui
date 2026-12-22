"use client"

import * as React from "react"
import "./radio-group.css"
import { motion, useReducedMotion } from "motion/react"

interface RadioCtx {
  name: string
  value: string | undefined
  setValue: (v: string) => void
  disabled?: boolean
}

const Ctx = React.createContext<RadioCtx | null>(null)

export interface RadioGroupProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Shared form name. Generated when omitted. */
  name?: string
  /** "plain" is a dot and a label; "card" makes the whole row a target. */
  variant?: "plain" | "card"
  orientation?: "vertical" | "horizontal"
  disabled?: boolean
  /** Required: a radio group with no name is unusable to a screen reader. */
  "aria-label"?: string
  "aria-labelledby"?: string
  className?: string
  children?: React.ReactNode
}

/**
 * A radio group built on real inputs sharing a name, so arrow-key roving and
 * form submission come from the browser rather than from a keydown handler.
 *
 * The selected dot is a single shared element moved with a layout animation,
 * so switching options reads as one mark travelling rather than two fading.
 */
export function RadioGroup({
  value, defaultValue, onValueChange, name, variant = "plain",
  orientation = "vertical", disabled, className, children, ...aria
}: RadioGroupProps) {
  const autoName = React.useId()
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : uncontrolled

  const setValue = React.useCallback(
    (v: string) => {
      if (!isControlled) setUncontrolled(v)
      onValueChange?.(v)
    },
    [isControlled, onValueChange],
  )

  const ctx = React.useMemo<RadioCtx>(
    () => ({ name: name ?? autoName, value: current, setValue, disabled }),
    [name, autoName, current, setValue, disabled],
  )

  return (
    <Ctx.Provider value={ctx}>
      <div
        role="radiogroup"
        aria-label={aria["aria-label"]}
        aria-labelledby={aria["aria-labelledby"]}
        data-variant={variant}
        data-orientation={orientation}
        className={`rg-radio${className ? ` ${className}` : ""}`}
      >
        {children}
      </div>
    </Ctx.Provider>
  )
}

export interface RadioGroupItemProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  value: string
  label?: React.ReactNode
  description?: React.ReactNode
  /** Right-aligned slot — a price, a duration, a badge. */
  meta?: React.ReactNode
}

export function RadioGroupItem({
  value, label, description, meta, disabled, id, className, ...props
}: RadioGroupItemProps) {
  const ctx = React.useContext(Ctx)
  const reduce = useReducedMotion()
  const autoId = React.useId()
  if (!ctx) throw new Error("RadioGroupItem must be used inside a RadioGroup")

  const inputId = id ?? autoId
  const on = ctx.value === value
  const isDisabled = disabled || ctx.disabled

  return (
    <label
      htmlFor={inputId}
      data-on={on ? "true" : undefined}
      className={`rg-radio__item${isDisabled ? " rg-radio__item--disabled" : ""}${className ? ` ${className}` : ""}`}
    >
      <input
        id={inputId}
        type="radio"
        className="rg-radio__input"
        name={ctx.name}
        value={value}
        checked={on}
        disabled={isDisabled}
        onChange={() => ctx.setValue(value)}
        aria-describedby={description ? `${inputId}-desc` : undefined}
        {...props}
      />

      <span className="rg-radio__dot" aria-hidden="true">
        {on ? (
          <motion.span
            layoutId={`rg-radio-${ctx.name}`}
            className="rg-radio__fill"
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 34 }}
          />
        ) : null}
      </span>

      {label || description ? (
        <span className="rg-radio__copy">
          {label ? <span className="rg-radio__label">{label}</span> : null}
          {description ? (
            <span id={`${inputId}-desc`} className="rg-radio__desc">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}

      {meta ? <span className="rg-radio__meta">{meta}</span> : null}
    </label>
  )
}
