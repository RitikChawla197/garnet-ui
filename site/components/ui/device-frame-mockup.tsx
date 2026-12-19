"use client"

import * as React from "react"
import "./device-frame-mockup.css"
import { motion, useReducedMotion } from "motion/react"

export type DeviceKind = "phone" | "tablet"

export interface DeviceFrameMockupProps {
  /** What goes on the screen — a screenshot, a live component, anything. */
  children?: React.ReactNode
  device?: DeviceKind
  /** Frame width in px. The aspect ratio follows the device. Defaults to 280. */
  width?: number
  /** Draw the notch / dynamic island. Defaults to true for phones. */
  notch?: boolean
  /** Status bar time. Omit to hide the bar entirely. */
  time?: string
  /** Tilt in degrees, for a three-quarter presentation. */
  tilt?: number
  /** Float gently. Off by default. */
  float?: boolean
  /** Accessible description of what is on the screen. */
  label?: string
  className?: string
}

export function DeviceFrameMockup({
  children,
  device = "phone",
  width = 280,
  notch,
  time = "9:41",
  tilt = 0,
  float = false,
  label,
  className = "",
}: DeviceFrameMockupProps) {
  const reduced = Boolean(useReducedMotion())
  const showNotch = notch ?? device === "phone"

  return (
    <motion.div
      className={`rg-dfm ${className}`.trim()}
      data-device={device}
      style={{ ["--dfm-w" as string]: `${width}px`, ["--dfm-tilt" as string]: `${tilt}deg` }}
      animate={float && !reduced ? { y: [0, -10, 0] } : undefined}
      transition={
        float && !reduced ? { duration: 6.5, repeat: Infinity, ease: "easeInOut" } : undefined
      }
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <div className="rg-dfm__frame">
        {/* Side buttons, drawn rather than imaged. */}
        <span className="rg-dfm__btn rg-dfm__btn--silent" aria-hidden />
        <span className="rg-dfm__btn rg-dfm__btn--up" aria-hidden />
        <span className="rg-dfm__btn rg-dfm__btn--down" aria-hidden />
        <span className="rg-dfm__btn rg-dfm__btn--power" aria-hidden />

        <div className="rg-dfm__screen">
          {showNotch && <span className="rg-dfm__notch" aria-hidden />}

          {time && (
            <div className="rg-dfm__status" aria-hidden>
              <span className="rg-dfm__time">{time}</span>
              <span className="rg-dfm__indicators">
                <svg viewBox="0 0 18 10" width="15" height="9" fill="currentColor">
                  <rect x="0" y="6" width="3" height="4" rx="0.6" />
                  <rect x="4" y="4" width="3" height="6" rx="0.6" />
                  <rect x="8" y="2" width="3" height="8" rx="0.6" />
                  <rect x="12" y="0" width="3" height="10" rx="0.6" opacity="0.4" />
                </svg>
                <svg viewBox="0 0 24 11" width="19" height="9" fill="none">
                  <rect x="0.5" y="0.5" width="19" height="10" rx="2.6" stroke="currentColor" opacity="0.5" />
                  <rect x="2" y="2" width="13" height="7" rx="1.4" fill="currentColor" />
                  <path d="M21.2 4v3a2 2 0 0 0 0-3Z" fill="currentColor" opacity="0.5" />
                </svg>
              </span>
            </div>
          )}

          <div className="rg-dfm__content">{children}</div>

          {device === "phone" && <span className="rg-dfm__home" aria-hidden />}
        </div>
      </div>
    </motion.div>
  )
}

export default DeviceFrameMockup
