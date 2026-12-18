"use client"

import * as React from "react"
import "./webhook-delivery-log.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface WebhookAttempt {
  /** Attempt number, 1-based. */
  n: number
  status: number
  atLabel: string
  /** Backoff waited before this attempt, e.g. "+30s". */
  delayLabel?: string
  error?: string
}

export interface WebhookDelivery {
  id: string
  event: string
  url: string
  status: number
  atLabel: string
  durationMs?: number
  /** Whether the HMAC signature on the payload checked out. */
  signatureVerified?: boolean
  attempts?: WebhookAttempt[]
  requestBody?: string
  responseBody?: string
}

function tone(status: number) {
  if (status >= 200 && status < 300) return "ok"
  if (status >= 300 && status < 400) return "redirect"
  if (status >= 400 && status < 500) return "client"
  return "server"
}

export interface DeliveryTraceProps {
  delivery: WebhookDelivery
  className?: string
}

export function DeliveryTrace({ delivery, className = "" }: DeliveryTraceProps) {
  const attempts = delivery.attempts ?? []
  return (
    <div className={`rg-whl__trace ${className}`.trim()}>
      {attempts.length > 0 && (
        <div className="rg-whl__attempts">
          <span className="rg-whl__trace-key">attempts</span>
          <div className="rg-whl__attempt-row">
            {attempts.map((a) => (
              <span key={a.n} className="rg-whl__attempt" data-tone={tone(a.status)} title={a.error}>
                <span className="rg-whl__attempt-n">#{a.n}</span>
                <span className="rg-whl__attempt-status">{a.status}</span>
                {a.delayLabel && <span className="rg-whl__attempt-delay">{a.delayLabel}</span>}
              </span>
            ))}
          </div>
        </div>
      )}

      {delivery.requestBody && (
        <div className="rg-whl__body">
          <span className="rg-whl__trace-key">request</span>
          <pre className="rg-whl__pre">
            <code>{delivery.requestBody}</code>
          </pre>
        </div>
      )}

      {delivery.responseBody && (
        <div className="rg-whl__body">
          <span className="rg-whl__trace-key">response</span>
          <pre className="rg-whl__pre">
            <code>{delivery.responseBody}</code>
          </pre>
        </div>
      )}
    </div>
  )
}

export interface WebhookLogProps {
  deliveries: WebhookDelivery[]
  /** Called when a row is replayed. Awaited, so the row can show its pending state. */
  onReplay?: (id: string) => void | Promise<void>
  title?: string
  className?: string
}

export function WebhookLog({ deliveries, onReplay, title = "Deliveries", className = "" }: WebhookLogProps) {
  const reduce = Boolean(useReducedMotion())
  const [open, setOpen] = React.useState<string | null>(null)
  const [replaying, setReplaying] = React.useState<string | null>(null)

  const failed = deliveries.filter((d) => d.status >= 400).length

  const replay = async (id: string) => {
    setReplaying(id)
    try {
      await onReplay?.(id)
    } finally {
      setReplaying(null)
    }
  }

  return (
    <div className={`rg-whl ${className}`.trim()}>
      <div className="rg-whl__head">
        <span className="rg-whl__title">{title}</span>
        <span className="rg-whl__summary">
          <span className="rg-whl__count">{deliveries.length} sent</span>
          {failed > 0 && <span className="rg-whl__count rg-whl__count--bad">{failed} failed</span>}
        </span>
      </div>

      <ul className="rg-whl__list">
        {deliveries.map((d) => {
          const isOpen = open === d.id
          const t = tone(d.status)
          return (
            <li key={d.id} className="rg-whl__item" data-open={isOpen ? "true" : "false"}>
              <div className="rg-whl__row">
                <button
                  type="button"
                  className="rg-whl__disclose"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : d.id)}
                >
                  <span className="rg-whl__chev" aria-hidden>
                    ›
                  </span>
                  <span className="rg-whl__status" data-tone={t}>
                    {d.status}
                  </span>
                  <span className="rg-whl__event">{d.event}</span>
                  <span className="rg-whl__url">{d.url}</span>
                </button>

                <span className="rg-whl__meta">
                  {d.signatureVerified !== undefined && (
                    <span className="rg-whl__hmac" data-ok={d.signatureVerified ? "true" : "false"}>
                      <span className="rg-whl__hmac-dot" aria-hidden />
                      {d.signatureVerified ? "HMAC ok" : "HMAC fail"}
                    </span>
                  )}
                  {d.durationMs != null && <span className="rg-whl__dur">{d.durationMs}ms</span>}
                  <span className="rg-whl__at">{d.atLabel}</span>
                  {onReplay && (
                    <button
                      type="button"
                      className="rg-whl__replay"
                      onClick={() => replay(d.id)}
                      disabled={replaying === d.id}
                    >
                      {replaying === d.id ? "Replaying…" : "Replay"}
                    </button>
                  )}
                </span>
              </div>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    className="rg-whl__drawer"
                    initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 320, damping: 34, mass: 0.7 }}
                  >
                    <DeliveryTrace delivery={d} />
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default WebhookLog
