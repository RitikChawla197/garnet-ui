"use client"

import * as React from "react"
import "./structured-output-stream.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type OutputFieldType = "string" | "text" | "number" | "boolean" | "enum" | "array"

export interface OutputField {
  key: string
  label: string
  /** Decides how an arrived value renders. Default "string". */
  type?: OutputFieldType
  /** Relative width of the pending skeleton, 0 to 1. Default 0.6. */
  fill?: number
}

export interface StructuredOutputStreamProps {
  /** The shape to reserve up front, so nothing shifts as values land. */
  schema: OutputField[]
  /** The object as it streams in. A key that is absent or undefined is still pending. */
  data: Record<string, unknown>
  title?: string
  /** Pulses the next unfilled field. Default true. */
  streaming?: boolean
  className?: string
}

function isFilled(data: Record<string, unknown>, key: string) {
  return Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined && data[key] !== null
}

function Value({ field, value }: { field: OutputField; value: unknown }) {
  const type = field.type ?? "string"

  if (type === "boolean") {
    const on = Boolean(value)
    return (
      <span className="rg-sos__bool" data-on={on ? "true" : "false"}>
        <span className="rg-sos__bool-dot" aria-hidden />
        {on ? "Yes" : "No"}
      </span>
    )
  }

  if (type === "enum") {
    return <span className="rg-sos__enum">{String(value)}</span>
  }

  if (type === "array") {
    const items = Array.isArray(value) ? value : [value]
    return (
      <span className="rg-sos__chips">
        {items.map((it, i) => (
          <motion.span
            key={`${String(it)}-${i}`}
            className="rg-sos__chip"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 480, damping: 30, delay: i * 0.035 }}
          >
            {String(it)}
          </motion.span>
        ))}
      </span>
    )
  }

  if (type === "number") {
    return <span className="rg-sos__num">{String(value)}</span>
  }

  return <span className={type === "text" ? "rg-sos__text" : "rg-sos__str"}>{String(value)}</span>
}

export function StructuredOutputStream({
  schema,
  data,
  title = "Extracted",
  streaming = true,
  className = "",
}: StructuredOutputStreamProps) {
  const reduce = Boolean(useReducedMotion())
  const done = schema.filter((f) => isFilled(data, f.key)).length
  const nextKey = schema.find((f) => !isFilled(data, f.key))?.key ?? null
  const complete = done === schema.length

  return (
    <div className={`rg-sos ${className}`.trim()} data-complete={complete ? "true" : "false"}>
      <div className="rg-sos__head">
        <span className="rg-sos__title">{title}</span>
        <span className="rg-sos__progress">
          <span className="rg-sos__progress-text">
            {done}/{schema.length}
          </span>
          <span className="rg-sos__progress-track" aria-hidden>
            <motion.span
              className="rg-sos__progress-fill"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: schema.length ? done / schema.length : 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 24 }}
            />
          </span>
        </span>
      </div>

      <dl className="rg-sos__list">
        {schema.map((field) => {
          const filled = isFilled(data, field.key)
          const pending = !filled
          const active = streaming && field.key === nextKey
          return (
            <div
              key={field.key}
              className="rg-sos__row"
              data-pending={pending ? "true" : "false"}
              data-active={active ? "true" : "false"}
            >
              <dt className="rg-sos__label">{field.label}</dt>
              <dd className="rg-sos__value">
                <AnimatePresence mode="wait" initial={false}>
                  {filled ? (
                    <motion.span
                      key="v"
                      className="rg-sos__value-in"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 3, filter: "blur(5px)" }}
                      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
                    >
                      <Value field={field} value={data[field.key]} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="s"
                      className="rg-sos__skeleton"
                      style={{ width: `${Math.round((field.fill ?? 0.6) * 100)}%` }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      aria-hidden
                    />
                  )}
                </AnimatePresence>
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

export default StructuredOutputStream
