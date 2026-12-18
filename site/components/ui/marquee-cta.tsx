"use client"

import * as React from "react"
import "./marquee-cta.css"
import { Marquee } from "@/components/ui/marquee"

export interface MarqueeCtaProps {
  /** The call to action, repeated across the strip. */
  label: string
  /** Makes the whole strip a link. */
  href?: string
  onClick?: () => void
  /** Node between repetitions. Defaults to a four-point star. */
  separator?: React.ReactNode
  /** Loop duration in seconds. Defaults to 30. */
  speed?: number
  /** How many times the label is repeated per track. Defaults to 4. */
  repeat?: number
  /** Scroll the other way. */
  reverse?: boolean
  /**
   * Type size of the label. Defaults to clamp(34px, 7vw, 86px).
   * A number is read as pixels.
   */
  size?: number | string
  className?: string
}

function Star() {
  return (
    <svg viewBox="0 0 24 24" width="0.62em" height="0.62em" aria-hidden="true" className="rg-mcta__star">
      <path
        d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0Z"
        fill="currentColor"
      />
    </svg>
  )
}

/**
 * Marquee CTA — one call to action at display size, scrolling edge to edge.
 *
 * A closing block that works as the whole footer: the text is big enough to
 * read at a glance while it moves, and the entire strip is the target, so
 * there is no small button to hunt for. The label is repeated for the loop
 * but announced once, so a screen reader hears a single link rather than the
 * same words four times.
 */
export function MarqueeCta({
  label,
  href,
  onClick,
  separator,
  speed = 30,
  repeat = 4,
  reverse = false,
  size,
  className = "",
}: MarqueeCtaProps) {
  const sep = separator ?? <Star />

  // The size var lives on the root like every Garnet token, so it has to be
  // set here rather than inherited from a parent.
  const rootStyle =
    size === undefined
      ? undefined
      : ({ ["--mcta-size" as string]: typeof size === "number" ? `${size}px` : size } as React.CSSProperties)

  const run = Array.from({ length: Math.max(1, repeat) }, (_, i) => (
    <span className="rg-mcta__run" key={i}>
      <span className="rg-mcta__label">{label}</span>
      <span className="rg-mcta__sep" aria-hidden="true">
        {sep}
      </span>
    </span>
  ))

  const strip = (
    <span className="rg-mcta__strip" aria-hidden={href || onClick ? "true" : undefined}>
      <Marquee speed={speed} reverse={reverse} gap={0} fadeEdges={false} pauseOnHover={false}>
        {run}
      </Marquee>
    </span>
  )

  if (href) {
    return (
      <a className={`rg-mcta ${className}`.trim()} style={rootStyle} href={href} aria-label={label}>
        {strip}
      </a>
    )
  }
  if (onClick) {
    return (
      <button type="button" className={`rg-mcta ${className}`.trim()} style={rootStyle} onClick={onClick} aria-label={label}>
        {strip}
      </button>
    )
  }
  return (
    <div className={`rg-mcta ${className}`.trim()} style={rootStyle}>
      {strip}
    </div>
  )
}

export default MarqueeCta
