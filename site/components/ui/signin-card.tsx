"use client"

import * as React from "react"
import "./signin-card.css"

export interface SigninCardProps {
  title?: string
  sub?: string
  providers?: { id: string; label: string }[]
  /** Resolve to an error message to show it, or to nothing on success. */
  onSubmit?: (v: { email: string; password: string }) => Promise<string | void>
  onProvider?: (id: string) => void
  className?: string
}

export function SigninCard({
  title = "Sign in",
  sub = "Welcome back.",
  providers = [
    { id: "github", label: "GitHub" },
    { id: "google", label: "Google" },
  ],
  onSubmit,
  onProvider,
  className,
}: SigninCardProps) {
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const id = React.useId()
  const errId = `${id}-err`

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setError(null)
    setBusy(true)
    try {
      const msg = await onSubmit?.({ email, password })
      if (msg) setError(msg)
    } catch {
      setError("Something went wrong. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={["rg-si", className].filter(Boolean).join(" ")}>
      <form className="rg-si__card" onSubmit={submit} noValidate>
        <h1 className="rg-si__title">{title}</h1>
        <p className="rg-si__sub">{sub}</p>

        {providers.length ? (
          <>
            <div className="rg-si__providers">
              {providers.map((p) => (
                <button key={p.id} type="button" onClick={() => onProvider?.(p.id)}>
                  {/* The provider name is in the text, not only in a logo,
                      so the button has an accessible name without a label. */}
                  Continue with {p.label}
                </button>
              ))}
            </div>
            <div className="rg-si__or"><span>or</span></div>
          </>
        ) : null}

        <label className="rg-si__label" htmlFor={`${id}-email`}>Email</label>
        <input
          id={`${id}-email`}
          /**
           * name and autocomplete are what let a password manager fill this.
           * A sign-in form without them is the single most common reason
           * people abandon one, and it costs two attributes.
           */
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
        />

        <div className="rg-si__row">
          <label className="rg-si__label" htmlFor={`${id}-pw`}>Password</label>
          <a className="rg-si__forgot" href="#">Forgot?</a>
        </div>
        <input
          id={`${id}-pw`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
        />

        {/* Present in the markup from the start and announced on change, so
            a screen reader hears the failure rather than finding it later. */}
        <p id={errId} className="rg-si__err" role="alert" aria-live="assertive">
          {error}
        </p>

        <button type="submit" className="rg-si__submit" disabled={busy}>
          {busy ? "Signing in\u2026" : "Sign in"}
        </button>

        <p className="rg-si__foot">
          No account? <a href="#">Create one</a>
        </p>
      </form>
    </div>
  )
}

export default SigninCard
