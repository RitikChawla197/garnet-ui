"use client"

import * as React from "react"
import "./signal-callout.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type SignalTone = "signal" | "trace" | "amber"

export interface SignalMetric {
  label: string
  value: string
}

export interface SignalCalloutProps {
  /** Concise eyebrow label above the headline (e.g. "Signal detected"). */
  eyebrow?: string
  /** Main callout text (e.g. "Inspect upstream branch trace"). */
  label: string
  /** Optional expandable trace description shown when clicked. */
  detail?: string
  /** Optional structured telemetry pairs inside the expanded well. */
  metrics?: SignalMetric[]
  /** Optional target URL rendered as an action link inside the expanded drawer (or directly if no detail). */
  href?: string
  actionLabel?: string
  /** Visual tone preset. Defaults to "signal" (uses --accent). */
  tone?: SignalTone
  /** Start expanded by default. Defaults to false. */
  defaultOpen?: boolean
  /** Callback when the user clicks inspect / launches the target. */
  onInspect?: () => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const EXPAND_SPRING = { type: "spring", stiffness: 360, damping: 30, mass: 0.65 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Signal Callout — Inline diegetic anomaly/branch link with faceted hex waveform
 * emblem and morph-in-place trace disclosure.
 */
export function SignalCallout({
  eyebrow = "Signal detected",
  label,
  detail,
  metrics = [],
  href,
  actionLabel = "Open trace",
  tone = "signal",
  defaultOpen = false,
  onInspect,
  className = "",
}: SignalCalloutProps) {
  const reduced = Boolean(useReducedMotion())
  const [open, setOpen] = React.useState(defaultOpen)
  const hasDrawer = Boolean(detail || metrics.length)

  const toggle = () => {
    if (hasDrawer) {
      setOpen((v) => !v)
    } else {
      onInspect?.()
      if (href && typeof window !== "undefined") {
        window.open(href, "_blank", "noopener,noreferrer")
      }
    }
  }

  return (
    <div
      className={`rg-sig ${className}`.trim()}
      data-tone={tone}
      data-open={open ? "on" : undefined}
    >
      <motion.button
        type="button"
        className="rg-sig__trigger"
        aria-expanded={hasDrawer ? open : undefined}
        whileTap={reduced ? undefined : { scale: 0.985 }}
        transition={PRESS_SPRING}
        onClick={toggle}
      >
        {/* Faceted Hex Bezel + Oscilloscope Waveform */}
        <span className="rg-sig__hex" aria-hidden="true">
          <svg viewBox="0 0 28 28" className="rg-sig__hex-frame" fill="none">
            <polygon
              points="14,1.5 25,7.8 25,20.2 14,26.5 3,20.2 3,7.8"
              className="rg-sig__hex-stroke"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </svg>
          <svg viewBox="0 0 20 14" className="rg-sig__wave" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1.5 7h3l2-4.2 3 8.4 2.3-5.4 1.6 1.2h5.1" className="rg-sig__wave-base" />
            <path d="M1.5 7h3l2-4.2 3 8.4 2.3-5.4 1.6 1.2h5.1" className="rg-sig__wave-pulse" />
          </svg>
        </span>

        <span className="rg-sig__copy">
          <span className="rg-sig__eyebrow">{eyebrow}</span>
          <span className="rg-sig__label">{label}</span>
        </span>

        <span className="rg-sig__arrow" aria-hidden="true">
          {hasDrawer ? (
            <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 5.5L7 9l3.5-3.5" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10L10 4M5 4h5v5" />
            </svg>
          )}
        </span>
      </motion.button>

      {/* In-Place Telemetry Disclosure */}
      <AnimatePresence initial={false}>
        {hasDrawer && open ? (
          <motion.div
            key="drawer"
            className="rg-sig__body"
            initial={
              reduced
                ? { height: "auto", opacity: 1 }
                : { height: 0, opacity: 0, filter: "blur(4px)" }
            }
            animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
            exit={
              reduced
                ? { height: 0, opacity: 0 }
                : { height: 0, opacity: 0, filter: "blur(4px)" }
            }
            transition={reduced ? INSTANT : EXPAND_SPRING}
          >
            <div className="rg-sig__inner">
              {detail ? <p className="rg-sig__detail">{detail}</p> : null}

              {(metrics.length || onInspect || href) ? (
                <div className="rg-sig__foot">
                  {metrics.length ? (
                    <dl className="rg-sig__metrics">
                      {metrics.map((m) => (
                        <div key={m.label} className="rg-sig__metric">
                          <dt>{m.label}</dt>
                          <dd>{m.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}

                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rg-sig__action"
                      onClick={() => onInspect?.()}
                    >
                      <span>{actionLabel}</span>
                      <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3.5 8.5L8.5 3.5M4.5 3.5h4v4" />
                      </svg>
                    </a>
                  ) : onInspect ? (
                    <button
                      type="button"
                      className="rg-sig__action"
                      onClick={onInspect}
                    >
                      <span>{actionLabel}</span>
                      <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3.5 8.5L8.5 3.5M4.5 3.5h4v4" />
                      </svg>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default SignalCallout
