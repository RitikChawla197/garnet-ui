"use client"

import * as React from "react"
import "./contact-section.css"

export interface ContactChannel {
  label: string
  value: string
  href?: string
  note?: string
}

export interface ContactSectionProps {
  title?: string
  intro?: string
  channels?: ContactChannel[]
  onSubmit?: (values: Record<string, string>) => void | Promise<void>
  className?: string
}

const CHANNELS: ContactChannel[] = [
  { label: "Email", value: "hello@example.com", href: "mailto:hello@example.com", note: "Replies within a working day." },
  { label: "Issues", value: "github.com/…/issues", href: "#", note: "Bugs and feature requests." },
  { label: "Office", value: "Lisbon, Portugal", note: "UTC+00, give or take an hour." },
]

export function ContactSection({
  title = "Get in touch",
  intro = "Questions about a component, a bug, or something you want built. All of it welcome.",
  channels = CHANNELS,
  onSubmit,
  className,
}: ContactSectionProps) {
  const [busy, setBusy] = React.useState(false)
  const [status, setStatus] = React.useState<"idle" | "sent" | "error">("idle")
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const id = (n: string) => `rg-ct-${uid}-${n}`

  const handle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    /* The honeypot. A real person never sees or focuses it, so anything in
       it came from something filling every field it found. */
    if ((data.get("company_website") as string)?.trim()) {
      setStatus("sent")
      return
    }

    const values: Record<string, string> = {}
    data.forEach((v, k) => {
      if (k !== "company_website") values[k] = String(v)
    })

    setBusy(true)
    try {
      await onSubmit?.(values)
      setStatus("sent")
      form.reset()
    } catch {
      setStatus("error")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={["rg-ct", className].filter(Boolean).join(" ")}>
      <div className="rg-ct__grid">
        <div className="rg-ct__aside">
          <h2>{title}</h2>
          {intro ? <p className="rg-ct__intro">{intro}</p> : null}
          <ul className="rg-ct__channels">
            {channels.map((c) => (
              <li key={c.label}>
                <span className="rg-ct__clabel">{c.label}</span>
                {c.href ? <a href={c.href}>{c.value}</a> : <span className="rg-ct__cvalue">{c.value}</span>}
                {c.note ? <small>{c.note}</small> : null}
              </li>
            ))}
          </ul>
        </div>

        <form className="rg-ct__form" onSubmit={handle} noValidate>
          <div className="rg-ct__row">
            <div className="rg-ct__field">
              <label htmlFor={id("name")}>Name</label>
              {/* autoComplete tokens are what let a browser and a password
                  manager fill this. Most contact forms omit them entirely,
                  which is why they are the one form nothing autofills. */}
              <input id={id("name")} name="name" type="text" autoComplete="name" required />
            </div>
            <div className="rg-ct__field">
              <label htmlFor={id("email")}>Email</label>
              <input
                id={id("email")}
                name="email"
                type="email"
                autoComplete="email"
                /* inputMode swaps the on-screen keyboard to one with an @
                   on it. type=email alone does not reliably do that. */
                inputMode="email"
                required
              />
            </div>
          </div>

          <div className="rg-ct__field">
            <label htmlFor={id("org")}>
              Organisation <span>optional</span>
            </label>
            <input id={id("org")} name="organization" type="text" autoComplete="organization" />
          </div>

          <div className="rg-ct__field">
            <label htmlFor={id("msg")}>Message</label>
            <textarea id={id("msg")} name="message" rows={4} required />
          </div>

          {/* Off-screen, not display:none. A hidden field is trivially
              skipped; one that is merely out of view is filled by anything
              walking the form. aria-hidden and tabIndex keep it away from
              anyone actually using the page. */}
          <div className="rg-ct__trap" aria-hidden="true">
            <label htmlFor={id("hp")}>Company website</label>
            <input id={id("hp")} name="company_website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="rg-ct__foot">
            <button type="submit" disabled={busy}>
              {busy ? "Sending..." : "Send message"}
            </button>
            {/* polite, not assertive: the result is worth hearing, but not
                worth interrupting whatever is being read. */}
            <p className="rg-ct__status" role="status" aria-live="polite" data-state={status}>
              {status === "sent" ? "Thanks — we'll be in touch." : status === "error" ? "That did not send. Try again?" : ""}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
