"use client"

import * as React from "react"
import "./signup-card.css"

export interface SignupCardProps {
  title?: string
  subtitle?: string
  /** Minimum password length. Stated up front, never only on failure. */
  minLength?: number
  termsHref?: string
  privacyHref?: string
  onSubmit?: (values: { name: string; email: string; password: string }) => void
  className?: string
}

const BANDS = ["Too short", "Weak", "Fair", "Strong"] as const
type Band = (typeof BANDS)[number]

/**
 * Advisory only. A meter that blocks submission trains people to append
 * "1!" to a word they already reuse, which is worse than the passphrase
 * it rejected.
 */
function strength(pw: string, min: number): { band: Band; score: number } {
  if (pw.length < min) return { band: "Too short", score: 0 }
  let score = 0
  if (pw.length >= min) score += 1
  if (pw.length >= min + 6) score += 1
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length
  if (classes >= 2) score += 1
  if (classes >= 3) score += 1
  /* Length beats character classes: a four-word passphrase is stronger
     than Tr0ub4dor&3 and most meters say the opposite. */
  if (pw.length >= 20) score = 4
  const band: Band = score >= 4 ? "Strong" : score >= 2 ? "Fair" : "Weak"
  return { band, score: Math.min(score, 4) }
}

export function SignupCard({
  title = "Create your account",
  subtitle = "No card needed. Cancel whenever.",
  minLength = 10,
  termsHref = "#terms",
  privacyHref = "#privacy",
  onSubmit,
  className = "",
}: SignupCardProps) {
  const uid = React.useId()
  const nameId = `${uid}-name`
  const emailId = `${uid}-email`
  const pwId = `${uid}-pw`
  const rulesId = `${uid}-rules`
  const meterId = `${uid}-meter`

  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [reveal, setReveal] = React.useState(false)
  const [accepted, setAccepted] = React.useState(false)

  const { band, score } = strength(password, minLength)

  /* The band is announced, not the score, and only when it changes.
     A live region tied to the input would speak on every keystroke,
     which makes the field unusable with a screen reader. */
  const [spoken, setSpoken] = React.useState("")
  const lastBand = React.useRef<Band | "">("")
  React.useEffect(() => {
    if (!password) {
      lastBand.current = ""
      setSpoken("")
      return
    }
    if (band !== lastBand.current) {
      lastBand.current = band
      setSpoken(`Password strength: ${band}`)
    }
  }, [band, password])

  return (
    <form
      className={`rg-su ${className}`.trim()}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.({ name, email, password })
      }}
      noValidate={false}
    >
      <div className="rg-su__head">
        <h2 className="rg-su__title">{title}</h2>
        {subtitle ? <p className="rg-su__sub">{subtitle}</p> : null}
      </div>

      <div className="rg-su__field">
        <label className="rg-su__label" htmlFor={nameId}>
          Full name
        </label>
        <input
          id={nameId}
          name="name"
          className="rg-su__input"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="rg-su__field">
        <label className="rg-su__label" htmlFor={emailId}>
          Work email
        </label>
        {/* type=email lets the browser validate. A hand-written regex
            here is how valid addresses get rejected - apostrophes, plus
            addressing, and every new TLD. */}
        <input
          id={emailId}
          name="email"
          className="rg-su__input"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="rg-su__field">
        <div className="rg-su__labelRow">
          <label className="rg-su__label" htmlFor={pwId}>
            Password
          </label>
          <button
            type="button"
            className="rg-su__reveal"
            onClick={() => setReveal((r) => !r)}
            aria-pressed={reveal}
          >
            {reveal ? "Hide" : "Show"}
          </button>
        </div>
        {/* new-password, not current-password: it is what tells a manager
            to offer to GENERATE one rather than fill the existing one. */}
        <input
          id={pwId}
          name="new-password"
          className="rg-su__input"
          type={reveal ? "text" : "password"}
          autoComplete="new-password"
          minLength={minLength}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby={`${rulesId} ${meterId}`}
          required
        />

        <p className="rg-su__rules" id={rulesId}>
          At least {minLength} characters. A few unrelated words beats a
          short one with symbols.
        </p>

        <div className="rg-su__meter" id={meterId}>
          <div className="rg-su__bars" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="rg-su__bar" data-on={password && i < score ? "" : undefined} />
            ))}
          </div>
          <span className="rg-su__band" aria-hidden="true">
            {password ? band : ""}
          </span>
        </div>
        <p className="rg-sr" aria-live="polite">
          {spoken}
        </p>
      </div>

      <label className="rg-su__terms">
        {/* Never defaultChecked. A pre-ticked consent box is not consent,
            and it is the same defect wherever it appears. */}
        <input
          type="checkbox"
          name="terms"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          required
        />
        <span>
          I agree to the <a href={termsHref}>Terms</a> and{" "}
          <a href={privacyHref}>Privacy Policy</a>.
        </span>
      </label>

      <button type="submit" className="rg-su__submit">
        Create account
      </button>

      <p className="rg-su__alt">
        Already have an account? <a href="#signin">Sign in</a>
      </p>
    </form>
  )
}
