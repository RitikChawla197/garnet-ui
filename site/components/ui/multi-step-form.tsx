"use client"

import * as React from "react"
import "./multi-step-form.css"

export interface StepField {
  name: string
  label: string
  type?: "text" | "email" | "tel" | "password" | "textarea" | "select"
  options?: { value: string; label: string }[]
  required?: boolean
  placeholder?: string
  autoComplete?: string
  hint?: string
  /** Return a message to reject, or null to accept. */
  validate?: (value: string, values: Record<string, string>) => string | null
}

export interface FormStep {
  id: string
  title: string
  description?: string
  fields: StepField[]
}

export interface MultiStepFormProps {
  steps: FormStep[]
  onSubmit: (values: Record<string, string>) => void | Promise<void>
  submitLabel?: string
  className?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function MultiStepForm({
  steps,
  onSubmit,
  submitLabel = "Submit",
  className,
}: MultiStepFormProps) {
  const [index, setIndex] = React.useState(0)
  const [values, setValues] = React.useState<Record<string, string>>({})
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState(false)

  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const formRef = React.useRef<HTMLFormElement>(null)
  const firstRender = React.useRef(true)

  const step = steps[index]
  const last = index === steps.length - 1

  /* When a step unmounts, the element that had focus goes with it and the
     browser drops focus to <body> - which sends a keyboard user back to
     the very top of the page and tells a screen reader nothing happened.
     Moving focus to the new step's heading is the whole of the fix, and
     it is the thing almost every wizard omits. Not on first render,
     though: stealing focus on page load is its own bug. */
  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
  }, [index])

  const setValue = (name: string, v: string) => {
    setValues((p) => ({ ...p, [name]: v }))
    /* Clear the error as soon as they start fixing it, rather than making
       them press Next again to find out whether they have. */
    setErrors((p) => (p[name] ? { ...p, [name]: "" } : p))
  }

  const checkStep = (): Record<string, string> => {
    const found: Record<string, string> = {}
    for (const f of step.fields) {
      const v = (values[f.name] ?? "").trim()
      if (f.required && !v) found[f.name] = `${f.label} is required`
      else if (v && f.type === "email" && !EMAIL.test(v)) found[f.name] = "That does not look like an email address"
      else if (f.validate) {
        const msg = f.validate(v, values)
        if (msg) found[f.name] = msg
      }
    }
    return found
  }

  const advance = async () => {
    const found = checkStep()
    setErrors(found)
    const bad = Object.keys(found).find((k) => found[k])
    if (bad) {
      /* Send them to the problem rather than announcing it somewhere they
         are not. */
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${bad}"]`)
      el?.focus()
      return
    }
    if (!last) {
      setIndex((i) => i + 1)
      return
    }
    setBusy(true)
    try {
      await onSubmit(values)
      setDone(true)
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className={["rg-msf", className].filter(Boolean).join(" ")}>
        <div className="rg-msf__done" role="status">
          <span className="rg-msf__tick" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 12.5l5.2 5.2L20 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h3>All done</h3>
          <p>Thanks — that is everything we needed.</p>
        </div>
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      className={["rg-msf", className].filter(Boolean).join(" ")}
      /* One real form around every step, so autofill and password
         managers see a coherent form - but the submit is intercepted.
         Pressing Enter in a text input submits the form it is in, which
         on step one of four means submitting a form the user has barely
         started. Here Enter advances instead, and only actually submits
         on the last step. */
      onSubmit={(e) => {
        e.preventDefault()
        void advance()
      }}
      noValidate
    >
      <ol className="rg-msf__rail">
        {steps.map((s, i) => (
          <li
            key={s.id}
            data-state={i < index ? "done" : i === index ? "current" : "todo"}
            aria-current={i === index ? "step" : undefined}
          >
            <span className="rg-msf__dot" aria-hidden="true">
              {i < index ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M5 12.5l4.6 4.6L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                i + 1
              )}
            </span>
            <span className="rg-msf__name">{s.title}</span>
          </li>
        ))}
      </ol>

      <div className="rg-msf__panel">
        <h3
          ref={headingRef}
          /* -1 so it can take focus programmatically without joining the
             tab order, where it would be a stop that does nothing. */
          tabIndex={-1}
          className="rg-msf__title"
        >
          {step.title}
        </h3>
        <p className="rg-sr" aria-live="polite">
          Step {index + 1} of {steps.length}: {step.title}
        </p>
        {step.description ? <p className="rg-msf__desc">{step.description}</p> : null}

        <div className="rg-msf__fields">
          {step.fields.map((f) => {
            const id = `${step.id}-${f.name}`
            const err = errors[f.name]
            const describedBy = [err ? `${id}-err` : null, f.hint ? `${id}-hint` : null]
              .filter(Boolean)
              .join(" ")
            const shared = {
              id,
              name: f.name,
              value: values[f.name] ?? "",
              placeholder: f.placeholder,
              autoComplete: f.autoComplete,
              "aria-invalid": err ? (true as const) : undefined,
              "aria-describedby": describedBy || undefined,
            }
            return (
              <div className="rg-msf__field" key={f.name} data-bad={err ? "" : undefined}>
                <label htmlFor={id}>
                  {f.label}
                  {f.required ? <i aria-hidden="true">*</i> : null}
                </label>
                {f.type === "textarea" ? (
                  <textarea {...shared} rows={3} onChange={(e) => setValue(f.name, e.target.value)} />
                ) : f.type === "select" ? (
                  <select {...shared} onChange={(e) => setValue(f.name, e.target.value)}>
                    <option value="">Choose...</option>
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...shared}
                    type={f.type ?? "text"}
                    onChange={(e) => setValue(f.name, e.target.value)}
                  />
                )}
                {f.hint && !err ? (
                  <small id={`${id}-hint`} className="rg-msf__hint">
                    {f.hint}
                  </small>
                ) : null}
                {err ? (
                  <small id={`${id}-err`} className="rg-msf__err">
                    {err}
                  </small>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      <div className="rg-msf__foot">
        <button
          type="button"
          className="rg-msf__back"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0 || busy}
        >
          Back
        </button>
        <span className="rg-msf__of" aria-hidden="true">
          {index + 1} / {steps.length}
        </span>
        {/* type=submit so Enter and the click take the same path. */}
        <button type="submit" className="rg-msf__next" disabled={busy}>
          {busy ? "Working..." : last ? submitLabel : "Next"}
        </button>
      </div>
    </form>
  )
}
