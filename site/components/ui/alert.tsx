"use client"

import * as React from "react"
import "./alert.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type AlertTone = "info" | "success" | "warning" | "danger"

export interface AlertProps {
  tone?: AlertTone
  title?: React.ReactNode
  children?: React.ReactNode
  /** A link or button; keep it to one. */
  action?: React.ReactNode
  dismissible?: boolean
  onDismiss?: () => void
  /**
   * Force the live-region politeness. By default warning and danger
   * interrupt and info and success wait their turn.
   */
  live?: "assertive" | "polite" | "off"
  icon?: React.ReactNode
  className?: string
}

const PATHS: Record<AlertTone, React.ReactNode> = {
  info: <><circle cx="8" cy="8" r="6.4" /><path d="M8 7.2v4M8 4.9v.01" /></>,
  success: <><circle cx="8" cy="8" r="6.4" /><path d="M5.2 8.2 7.2 10.2 10.9 6" /></>,
  warning: <><path d="M8 2.2 14.6 13.4H1.4z" /><path d="M8 6.4v3.1M8 11.6v.01" /></>,
  danger: <><circle cx="8" cy="8" r="6.4" /><path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" /></>,
}

export function Alert({
  tone = "info",
  title,
  children,
  action,
  dismissible = false,
  onDismiss,
  live,
  icon,
  className,
}: AlertProps) {
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState(true)

  // Severity decides politeness by default. An error that waits politely
  // behind whatever is already speaking is an error nobody hears.
  const politeness = live ?? (tone === "danger" || tone === "warning" ? "assertive" : "polite")

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          className={["rg-alert", className].filter(Boolean).join(" ")}
          data-tone={tone}
          role={politeness === "assertive" ? "alert" : "status"}
          aria-live={politeness === "off" ? undefined : politeness}
          initial={reduce ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="rg-alert__icon" aria-hidden="true">
            {icon ?? (
              <svg viewBox="0 0 16 16">{PATHS[tone]}</svg>
            )}
          </span>

          <div className="rg-alert__body">
            {title ? <p className="rg-alert__title">{title}</p> : null}
            {children ? <div className="rg-alert__text">{children}</div> : null}
            {action ? <div className="rg-alert__action">{action}</div> : null}
          </div>

          {dismissible ? (
            <button
              type="button"
              className="rg-alert__x"
              aria-label="Dismiss"
              onClick={() => {
                setOpen(false)
                onDismiss?.()
              }}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.6 4.6 11.4 11.4M11.4 4.6 4.6 11.4" /></svg>
            </button>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export default Alert
