"use client"

import * as React from "react"
import "./checkbox.css"
import { motion, useReducedMotion } from "motion/react"

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "checked" | "onChange" | "size"> {
  checked?: boolean
  defaultChecked?: boolean
  /** Neither on nor off — the parent of a partly-selected group. */
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: React.ReactNode
  description?: React.ReactNode
  /** Box edge in px. */
  size?: number
}

/**
 * A checkbox that keeps the real input.
 *
 * The native control stays in the DOM and takes focus and keyboard; the box
 * is drawn over it. That means form submission, labels, autofill and screen
 * readers all behave without re-implementing any of it — which is where most
 * hand-rolled checkboxes quietly fail.
 *
 * The tick is drawn with pathLength rather than faded in, so it reads as a
 * mark being made rather than an image appearing.
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { checked, defaultChecked, indeterminate, onCheckedChange, label, description,
      size = 18, className, disabled, id, ...props },
    ref,
  ) {
    const reduce = useReducedMotion()
    const autoId = React.useId()
    const inputId = id ?? autoId
    const innerRef = React.useRef<HTMLInputElement>(null)
    React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement)

    const [uncontrolled, setUncontrolled] = React.useState(Boolean(defaultChecked))
    const isControlled = checked !== undefined
    const on = isControlled ? checked : uncontrolled

    // indeterminate is a DOM property, not an attribute — it cannot be set in JSX
    React.useEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = Boolean(indeterminate)
    }, [indeterminate])

    const toggle = (next: boolean) => {
      if (!isControlled) setUncontrolled(next)
      onCheckedChange?.(next)
    }

    const spring = reduce
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 520, damping: 30 }

    return (
      <div
        className={`rg-cbx${disabled ? " rg-cbx--disabled" : ""}${className ? ` ${className}` : ""}`}
        style={{ ["--cb-size" as string]: `${size}px` }}
      >
        <span className="rg-cbx__control">
          <input
            ref={innerRef}
            id={inputId}
            type="checkbox"
            className="rg-cbx__input"
            checked={on}
            disabled={disabled}
            onChange={(e) => toggle(e.currentTarget.checked)}
            aria-describedby={description ? `${inputId}-desc` : undefined}
            {...props}
          />
          <motion.span
            className="rg-cbx__box"
            data-on={on || indeterminate ? "true" : undefined}
            animate={{ scale: 1 }}
            whileTap={reduce || disabled ? undefined : { scale: 0.88 }}
            transition={spring}
            aria-hidden="true"
          >
            <svg viewBox="0 0 18 18" className="rg-cbx__mark" fill="none" aria-hidden="true">
              {indeterminate ? (
                <motion.line
                  x1="4.5" y1="9" x2="13.5" y2="9"
                  stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}
                />
              ) : (
                <motion.path
                  d="M4 9.2 7.4 12.5 14 5.8"
                  stroke="currentColor" strokeWidth="2.2"
                  strokeLinecap="round" strokeLinejoin="round"
                  initial={false}
                  animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.19, ease: [0.2, 0.8, 0.3, 1] }}
                />
              )}
            </svg>
          </motion.span>
        </span>

        {label || description ? (
          <span className="rg-cbx__copy">
            {label ? (
              <label htmlFor={inputId} className="rg-cbx__label">
                {label}
              </label>
            ) : null}
            {description ? (
              <span id={`${inputId}-desc`} className="rg-cbx__desc">
                {description}
              </span>
            ) : null}
          </span>
        ) : null}
      </div>
    )
  },
)
