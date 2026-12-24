"use client"

import * as React from "react"
import { minutesUntil, backoffDelay, countdownParts } from "@/lib/maintenance"
import "./maintenance-page.css"

export interface MaintenancePageProps {
  title?: string
  message?: string
  /** When service is expected back. Drives the countdown. */
  until?: Date | string | null
  statusHref?: string
  /**
   * Called to check whether the service is back. Return true to reload.
   * Omit and no polling happens at all.
   */
  onRetry?: () => Promise<boolean> | boolean
  /** First retry delay in ms; doubles each failure up to maxDelay. */
  retryDelay?: number
  maxDelay?: number
  locale?: string
  className?: string
}

export function MaintenancePage({
  title = "Back shortly",
  message = "We're applying an update. Nothing you've saved is affected.",
  until = null,
  statusHref,
  onRetry,
  retryDelay = 15_000,
  maxDelay = 5 * 60_000,
  locale,
  className = "",
}: MaintenancePageProps) {
  const target = React.useMemo(
    () => (until === null ? null : until instanceof Date ? until : new Date(until)),
    [until],
  )

  /* null until mounted, so the server and client render the same thing.
     A countdown computed during render differs between them by however
     long the response took, and the tree fails to hydrate. */
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [])

  const mins = now === null ? null : minutesUntil(target, now)
  /* Formatted in the unit a person would say, not always in minutes. */
  const part = now === null ? null : countdownParts(target, now)
  const overdue = mins === 0

  const [attempt, setAttempt] = React.useState(0)
  const [checking, setChecking] = React.useState(false)
  const retryRef = React.useRef(onRetry)
  React.useEffect(() => {
    retryRef.current = onRetry
  }, [onRetry])

  React.useEffect(() => {
    if (!onRetry) return
    let cancelled = false
    const delay = backoffDelay(attempt, retryDelay, maxDelay)
    const id = setTimeout(async () => {
      if (cancelled) return
      setChecking(true)
      try {
        const back = await retryRef.current?.()
        if (!cancelled && back) {
          window.location.reload()
          return
        }
      } catch {
        /* A failed check is just another failed check. */
      }
      if (!cancelled) {
        setChecking(false)
        setAttempt((a) => a + 1)
      }
    }, delay)
    return () => {
      cancelled = true
      clearTimeout(id)
    }
  }, [attempt, onRetry, retryDelay, maxDelay])

  const rtf = React.useMemo(
    () => new Intl.RelativeTimeFormat(locale, { numeric: "auto" }),
    [locale],
  )

  /* Announced only when the minute changes, not on every tick, and never
     while the number is still unknown on the server. */
  const [spoken, setSpoken] = React.useState("")
  const lastMin = React.useRef<number | null>(null)
  React.useEffect(() => {
    if (mins === null || mins === lastMin.current) return
    lastMin.current = mins
    const p = countdownParts(target, Date.now())
    setSpoken(
      mins === 0 || !p
        ? "Taking longer than expected"
        : `Back in about ${p.value} ${p.unit}${p.value === 1 ? "" : "s"}`,
    )
  }, [mins, target])

  return (
    <section className={`rg-mnt ${className}`.trim()} aria-labelledby="rg-mnt-title">
      <div className="rg-mnt__inner">
        <span className="rg-mnt__badge" aria-hidden="true">
          <span className="rg-mnt__pulse" />
        </span>

        <h1 className="rg-mnt__title" id="rg-mnt-title">
          {title}
        </h1>
        <p className="rg-mnt__msg">{message}</p>

        {target ? (
          <p className="rg-mnt__eta">
            {mins === null ? (
              /* Matches the server render exactly. */
              <span className="rg-mnt__etaIdle">Checking how long&hellip;</span>
            ) : overdue ? (
              <>
                This is taking longer than we expected. We&rsquo;re still on it.
              </>
            ) : (
              <>
                Expected back <strong>{rtf.format(part!.value, part!.unit)}</strong>
              </>
            )}
          </p>
        ) : null}

        <p className="rg-sr" role="status" aria-live="polite">
          {spoken}
        </p>

        <div className="rg-mnt__actions">
          <button
            type="button"
            className="rg-mnt__btn rg-mnt__btn--primary"
            onClick={() => window.location.reload()}
          >
            Try again now
          </button>
          {statusHref ? (
            <a className="rg-mnt__btn" href={statusHref}>
              Status page
            </a>
          ) : null}
        </div>

        {onRetry ? (
          <p className="rg-mnt__auto">
            {checking
              ? "Checking\u2026"
              : `Checking again automatically${
                  attempt > 0 ? ` \u2014 every ${Math.round(backoffDelay(attempt, retryDelay, maxDelay) / 1000)}s` : ""
                }`}
          </p>
        ) : null}
      </div>
    </section>
  )
}
