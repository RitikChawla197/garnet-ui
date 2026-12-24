"use client"

import * as React from "react"
import "./form-field.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface FieldParts {
  id: string
  /** Pass straight to the control; already ordered description then error. */
  "aria-describedby": string | undefined
  "aria-invalid": true | undefined
  "aria-required": true | undefined
  required: boolean
}

export interface FormFieldProps {
  label: string
  /** Render prop gets the wiring; a single element child is cloned instead. */
  children: React.ReactNode | ((parts: FieldParts) => React.ReactNode)
  description?: React.ReactNode
  error?: string
  required?: boolean
  /** Mark it as optional instead of marking everything else as required. */
  optional?: boolean
  /** Current and maximum length, rendered as a counter. */
  count?: { value: number; max: number }
  /** Hide the label visually but keep it for assistive tech. */
  hideLabel?: boolean
  id?: string
  className?: string
}

export function FormField({
  label,
  children,
  description,
  error,
  required = false,
  optional = false,
  count,
  hideLabel = false,
  id,
  className,
}: FormFieldProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const fieldId = id ?? autoId
  const descId = `${fieldId}-desc`
  const errId = `${fieldId}-err`

  /**
   * Order matters. A screen reader reads describedby in the order given,
   * so the description comes first and the error last — the correction is
   * the thing you want heard most recently.
   */
  const describedBy = [description ? descId : null, error ? errId : null].filter(Boolean).join(" ") || undefined

  const parts: FieldParts = {
    id: fieldId,
    "aria-describedby": describedBy,
    "aria-invalid": error ? true : undefined,
    "aria-required": required ? true : undefined,
    required,
  }

  const control =
    typeof children === "function"
      ? children(parts)
      : React.isValidElement(children)
        ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
            // Only fill gaps: anything the child already sets wins, so a
            // control with its own describedby is not silently overwritten.
            id: (children.props as Record<string, unknown>).id ?? parts.id,
            "aria-describedby":
              (children.props as Record<string, unknown>)["aria-describedby"] ?? parts["aria-describedby"],
            "aria-invalid":
              (children.props as Record<string, unknown>)["aria-invalid"] ?? parts["aria-invalid"],
            "aria-required":
              (children.props as Record<string, unknown>)["aria-required"] ?? parts["aria-required"],
          })
        : children

  const over = count ? count.value > count.max : false

  return (
    <div className={["rg-ff", className].filter(Boolean).join(" ")} data-invalid={error ? "" : undefined}>
      <div className="rg-ff__top">
        <label className={hideLabel ? "rg-sr" : "rg-ff__label"} htmlFor={fieldId}>
          {label}
          {required ? (
            <>
              <span className="rg-ff__req" aria-hidden="true">
                *
              </span>
              <span className="rg-sr"> (required)</span>
            </>
          ) : null}
          {optional && !required ? <span className="rg-ff__opt">Optional</span> : null}
        </label>

        {count ? (
          <span className="rg-ff__count" data-over={over ? "" : undefined} aria-hidden="true">
            {count.value}/{count.max}
          </span>
        ) : null}
      </div>

      {description ? (
        <p className="rg-ff__desc" id={descId}>
          {description}
        </p>
      ) : null}

      <div className="rg-ff__control">{control}</div>

      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            className="rg-ff__err"
            id={errId}
            // alert, not status: a validation failure should interrupt,
            // because the next thing the person does is usually submit.
            role="alert"
            initial={reduce ? false : { opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16 }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="6.4" />
              <path d="M8 5v3.6M8 10.8v.01" />
            </svg>
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default FormField
