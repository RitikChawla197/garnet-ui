"use client"

import * as React from "react"
import "./hatched-frame.css"

export interface HatchedFrameProps {
  children?: React.ReactNode
  /** Band thickness in pixels. Defaults to 26. */
  band?: number
  /** Stripe angle in degrees. Defaults to 45. */
  angle?: number
  /** Stripe pitch in pixels. Defaults to 9. */
  pitch?: number
  /** Which edges carry a band. Defaults to block (top and bottom only). */
  edges?: "block" | "all"
  /** L-shaped registration marks at the corners. Defaults to true. */
  cropMarks?: boolean
  /** Any CSS colour for the stripes. Defaults to the theme foreground at low alpha. */
  color?: string
  className?: string
}

export function HatchedFrame({
  children,
  band = 26,
  angle = 45,
  pitch = 9,
  edges = "block",
  cropMarks = true,
  color,
  className = "",
}: HatchedFrameProps) {
  return (
    <div
      className={`rg-hfr ${className}`.trim()}
      data-edges={edges}
      data-crop={cropMarks ? "on" : undefined}
      style={
        {
          "--hfr-band": `${band}px`,
          "--hfr-angle": `${angle}deg`,
          "--hfr-pitch": `${pitch}px`,
          ...(color ? { "--hfr-stripe": color } : {}),
        } as React.CSSProperties
      }
    >
      <span className="rg-hfr__band rg-hfr__band--top" aria-hidden />
      <span className="rg-hfr__band rg-hfr__band--bottom" aria-hidden />
      {edges === "all" && (
        <>
          <span className="rg-hfr__band rg-hfr__band--left" aria-hidden />
          <span className="rg-hfr__band rg-hfr__band--right" aria-hidden />
        </>
      )}

      {cropMarks && (
        <>
          <span className="rg-hfr__crop rg-hfr__crop--tl" aria-hidden />
          <span className="rg-hfr__crop rg-hfr__crop--tr" aria-hidden />
          <span className="rg-hfr__crop rg-hfr__crop--bl" aria-hidden />
          <span className="rg-hfr__crop rg-hfr__crop--br" aria-hidden />
        </>
      )}

      <div className="rg-hfr__inner">{children}</div>
    </div>
  )
}

export default HatchedFrame
