"use client"

import * as React from "react"
import "./newsletter-form.css"

export interface NewsletterFormProps {
  title?: string
  sub?: string
  placeholder?: string
  cta?: string
  /** Resolve with an error message to show it, or nothing to succeed. */
  onSubmit?: (email: string) => Promise<string | void>
  className?: string
}

export function NewsletterForm({
  title = "Know when something lands",
  sub = "New components and blocks, roughly monthly. No digests, no drip sequence.",
  placeholder = "you@company.com",
  cta = "Subscribe",
  onSubmit,
  className,
}: NewsletterFormProps) {
  const [email, setEmail] = React.useState("")
  const [state, setState] = React.useState<"idle" | "busy" | "done">("idle")
  const [error, setError] = React.useState<string | null>(null)
  const id = React.useId()
  const errId = `${id}-err`
  /* A field no human sees. A bot fills every input it finds, so anything
     arriving with this set is discarded without troubling the user with a
     puzzle. */
  const trap = React.useRef("")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state === "busy") return
    if (trap.current) return
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("That does not look like an email address.")
      return
    }
    setError(null)
    setState("busy")
    try {
      const msg = await onSubmit?.(email)
      if (msg) {
        setError(msg)
        setState("idle")
      } else {
        setState("done")
      }
    } catch {
      setError("Could not subscribe just now. Try again.")
      setState("idle")
    }
  }

  return (
    <section className={["rg-nl", className].filter(Boolean).join(" ")}>
      <div className="rg-nl__in">
        <h2>{title}</h2>
        <p className="rg-nl__sub">{sub}</p>

        {/**
         * Success replaces the form rather than appearing beneath it. A
         * confirmation under a still-editable field invites a second
         * submission, and people do send twice.
         */}
        {state === "done" ? (
          <p className="rg-nl__done" role="status">
            Done — check {email} for a confirmation.
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="rg-nl__row">
              <label className="rg-sr" htmlFor={`${id}-email`}>Email address</label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder={placeholder}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError(null)
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errId : undefined}
              />
              <button type="submit" disabled={state === "busy"}>
                {state === "busy" ? "Subscribing\u2026" : cta}
              </button>
            </div>

            <input
              className="rg-nl__trap"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              onChange={(e) => {
                trap.current = e.target.value
              }}
            />

            <p id={errId} className="rg-nl__err" role="alert">{error}</p>
          </form>
        )}
      </div>
    </section>
  )
}

export default NewsletterForm
