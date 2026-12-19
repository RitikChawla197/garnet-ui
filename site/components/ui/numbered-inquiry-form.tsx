"use client"

import * as React from "react"
import "./numbered-inquiry-form.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type InquiryFieldType = "text" | "email" | "textarea" | "choice"

export interface InquiryField {
  id: string
  label: string
  type?: InquiryFieldType
  required?: boolean
  placeholder?: string
  /** For type "choice": the selectable chips. Multiple may be chosen. */
  options?: string[]
}

export interface NumberedInquiryFormProps {
  fields: InquiryField[]
  title?: string
  note?: string
  submitLabel?: string
  /** Called with the collected values once every required field is filled. */
  onSubmit?: (values: Record<string, string | string[]>) => void
  className?: string
}

const pad = (n: number) => String(n).padStart(2, "0")

export function NumberedInquiryForm({
  fields,
  title,
  note,
  submitLabel = "Submit",
  onSubmit,
  className = "",
}: NumberedInquiryFormProps) {
  const reduced = Boolean(useReducedMotion())
  const [values, setValues] = React.useState<Record<string, string | string[]>>({})
  const [errors, setErrors] = React.useState<Record<string, boolean>>({})
  const [sent, setSent] = React.useState(false)

  const set = (id: string, v: string | string[]) => {
    setValues((prev) => ({ ...prev, [id]: v }))
    setErrors((prev) => (prev[id] ? { ...prev, [id]: false } : prev))
  }

  const toggle = (id: string, opt: string) => {
    const cur = (values[id] as string[] | undefined) ?? []
    set(id, cur.includes(opt) ? cur.filter((o) => o !== opt) : [...cur, opt])
  }

  const empty = (f: InquiryField) => {
    const v = values[f.id]
    return Array.isArray(v) ? v.length === 0 : !String(v ?? "").trim()
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const bad: Record<string, boolean> = {}
    for (const f of fields) if (f.required && empty(f)) bad[f.id] = true
    setErrors(bad)
    if (Object.keys(bad).length > 0) {
      // Move the user to the first unanswered question rather than just reddening it.
      const first = fields.find((f) => bad[f.id])
      if (first) document.getElementById(`rg-nif-${first.id}`)?.focus()
      return
    }
    setSent(true)
    onSubmit?.(values)
  }

  return (
    <form className={`rg-nif ${className}`.trim()} onSubmit={submit} noValidate>
      {(title || note) && (
        <div className="rg-nif__head">
          {title && <h3 className="rg-nif__title">{title}</h3>}
          {note && <p className="rg-nif__note">{note}</p>}
        </div>
      )}

      <ol className="rg-nif__list">
        {fields.map((f, i) => {
          const type = f.type ?? "text"
          const bad = Boolean(errors[f.id])
          return (
            <li key={f.id} className="rg-nif__row" data-error={bad ? "true" : undefined}>
              <span className="rg-nif__num" aria-hidden>
                {pad(i + 1)}.
              </span>

              <div className="rg-nif__field">
                <label className="rg-nif__label" htmlFor={`rg-nif-${f.id}`}>
                  {f.label}
                  {f.required && (
                    <span className="rg-nif__req" aria-label="required">
                      *
                    </span>
                  )}
                </label>

                {type === "choice" ? (
                  <div className="rg-nif__chips" id={`rg-nif-${f.id}`} tabIndex={-1}>
                    {(f.options ?? []).map((opt) => {
                      const on = ((values[f.id] as string[] | undefined) ?? []).includes(opt)
                      return (
                        <button
                          key={opt}
                          type="button"
                          className="rg-nif__chip"
                          data-on={on ? "true" : "false"}
                          aria-pressed={on}
                          onClick={() => toggle(f.id, opt)}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                ) : type === "textarea" ? (
                  <textarea
                    id={`rg-nif-${f.id}`}
                    className="rg-nif__input rg-nif__input--area"
                    rows={3}
                    placeholder={f.placeholder}
                    value={(values[f.id] as string) ?? ""}
                    onChange={(e) => set(f.id, e.target.value)}
                    aria-invalid={bad || undefined}
                  />
                ) : (
                  <input
                    id={`rg-nif-${f.id}`}
                    className="rg-nif__input"
                    type={type}
                    placeholder={f.placeholder}
                    value={(values[f.id] as string) ?? ""}
                    onChange={(e) => set(f.id, e.target.value)}
                    aria-invalid={bad || undefined}
                  />
                )}

                <AnimatePresence initial={false}>
                  {bad && (
                    <motion.span
                      key="err"
                      className="rg-nif__err"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                    >
                      This one is needed
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="rg-nif__foot">
        <button type="submit" className="rg-nif__submit" disabled={sent}>
          {sent ? "Sent" : submitLabel}
        </button>
        <AnimatePresence>
          {sent && (
            <motion.span
              key="sent"
              className="rg-nif__sent"
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22 }}
            >
              Thanks — we usually reply within a few days.
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
}

export default NumberedInquiryForm
