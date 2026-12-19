"use client"

import * as React from "react"
import "./promo-bar.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface PromoBarProps {
  message: string
  /** Shown before the message as a small chip. */
  tag?: string
  ctaLabel?: string
  ctaHref?: string
  onCta?: () => void
  dismissible?: boolean
  /** Controlled visibility. Leave unset to let the bar manage its own. */
  open?: boolean
  onDismiss?: () => void
  tone?: "accent" | "contrast"
  className?: string
}

export function PromoBar({
  message,
  tag,
  ctaLabel,
  ctaHref,
  onCta,
  dismissible = true,
  open,
  onDismiss,
  tone = "accent",
  className = "",
}: PromoBarProps) {
  const reduced = Boolean(useReducedMotion())
  const [selfOpen, setSelfOpen] = React.useState(true)
  const isOpen = open ?? selfOpen

  const dismiss = () => {
    if (open === undefined) setSelfOpen(false)
    onDismiss?.()
  }

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          key="promo"
          className={`rg-pmb ${className}`.trim()}
          data-tone={tone}
          role="region"
          aria-label="Promotion"
          initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={reduced ? { duration: 0.15 } : { type: "spring", stiffness: 340, damping: 34 }}
        >
          <div className="rg-pmb__in">
            {tag && <span className="rg-pmb__tag">{tag}</span>}
            <span className="rg-pmb__msg">{message}</span>
            {ctaLabel &&
              (ctaHref ? (
                <a className="rg-pmb__cta" href={ctaHref}>
                  {ctaLabel}
                  <span aria-hidden>→</span>
                </a>
              ) : (
                <button type="button" className="rg-pmb__cta" onClick={onCta}>
                  {ctaLabel}
                  <span aria-hidden>→</span>
                </button>
              ))}
          </div>

          {dismissible && (
            <button type="button" className="rg-pmb__x" onClick={dismiss} aria-label="Dismiss promotion">
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default PromoBar
