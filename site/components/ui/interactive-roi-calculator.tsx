"use client"

import * as React from "react"
import "./interactive-roi-calculator.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface RoiInput {
  id: string
  label: string
  min: number
  max: number
  step?: number
  /** Starting value. */
  value: number
  /** Shown after the number, e.g. "hrs". */
  unit?: string
  /** Shown before the number, e.g. "$". */
  prefix?: string
  hint?: string
}

export interface RoiOutput {
  label: string
  value: string
  hint?: string
  /** Renders larger, for the headline figure. */
  emphasis?: boolean
  tone?: "default" | "positive" | "negative"
}

export interface InteractiveRoiCalculatorProps {
  inputs: RoiInput[]
  /**
   * Derives the outputs from the current values. The maths belongs to the
   * consumer — every business models return differently and a built-in formula
   * would be wrong for most of them.
   */
  compute: (values: Record<string, number>) => RoiOutput[]
  onChange?: (values: Record<string, number>) => void
  title?: string
  note?: string
  className?: string
}

export function InteractiveRoiCalculator({
  inputs,
  compute,
  onChange,
  title = "Estimate your return",
  note,
  className = "",
}: InteractiveRoiCalculatorProps) {
  const reduced = Boolean(useReducedMotion())
  const [values, setValues] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(inputs.map((i) => [i.id, i.value])),
  )

  const set = (id: string, v: number) => {
    const next = { ...values, [id]: v }
    setValues(next)
    onChange?.(next)
  }

  const outputs = React.useMemo(() => {
    try {
      return compute(values)
    } catch {
      return []
    }
  }, [compute, values])

  const reset = () => {
    const next = Object.fromEntries(inputs.map((i) => [i.id, i.value]))
    setValues(next)
    onChange?.(next)
  }

  const dirty = inputs.some((i) => values[i.id] !== i.value)

  return (
    <div className={`rg-roi ${className}`.trim()}>
      <div className="rg-roi__head">
        <span className="rg-roi__title">{title}</span>
        <AnimatePresence initial={false}>
          {dirty && (
            <motion.button
              type="button"
              className="rg-roi__reset"
              onClick={reset}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.16 }}
            >
              Reset
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="rg-roi__inputs">
        {inputs.map((input) => {
          const v = values[input.id] ?? input.value
          const pct = ((v - input.min) / Math.max(1, input.max - input.min)) * 100
          return (
            <label key={input.id} className="rg-roi__field">
              <span className="rg-roi__field-head">
                <span className="rg-roi__label">{input.label}</span>
                <span className="rg-roi__value">
                  {input.prefix}
                  {v.toLocaleString("en-US")}
                  {input.unit && <span className="rg-roi__unit">{input.unit}</span>}
                </span>
              </span>
              <input
                className="rg-roi__slider"
                type="range"
                min={input.min}
                max={input.max}
                step={input.step ?? 1}
                value={v}
                style={{ "--roi-pct": `${pct}%` } as React.CSSProperties}
                onChange={(e) => set(input.id, Number(e.target.value))}
                aria-label={input.label}
              />
              {input.hint && <span className="rg-roi__hint">{input.hint}</span>}
            </label>
          )
        })}
      </div>

      <div className="rg-roi__outputs">
        {outputs.map((o) => (
          <div
            key={o.label}
            className="rg-roi__out"
            data-emphasis={o.emphasis ? "true" : "false"}
            data-tone={o.tone ?? "default"}
          >
            <span className="rg-roi__out-label">{o.label}</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={o.value}
                className="rg-roi__out-value"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 7 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
                transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 520, damping: 34, mass: 0.6 }}
              >
                {o.value}
              </motion.span>
            </AnimatePresence>
            {o.hint && <span className="rg-roi__out-hint">{o.hint}</span>}
          </div>
        ))}
      </div>

      {note && <p className="rg-roi__note">{note}</p>}
    </div>
  )
}

export default InteractiveRoiCalculator
