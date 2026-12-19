"use client"

import * as React from "react"
import "./letter-roll-button.css"

export interface LetterRollButtonProps {
  /** The label. Rolled one character at a time, so keep it short. */
  children: string
  href?: string
  onClick?: () => void
  variant?: "solid" | "outline" | "ghost"
  size?: "sm" | "md" | "lg"
  /** Milliseconds between adjacent characters. Defaults to 18. */
  stagger?: number
  disabled?: boolean
  className?: string
}

/** Space is rendered as a non-breaking space so the roll keeps its rhythm. */
function split(label: string) {
  return Array.from(label).map((ch) => (ch === " " ? "\u00a0" : ch))
}

export function LetterRollButton({
  children,
  href,
  onClick,
  variant = "solid",
  size = "md",
  stagger = 18,
  disabled = false,
  className = "",
}: LetterRollButtonProps) {
  const chars = React.useMemo(() => split(children), [children])

  const inner = (
    <>
      {/* The accessible label. The rolling glyphs below are decorative. */}
      <span className="rg-lrb__sr">{children}</span>
      <span className="rg-lrb__rows" aria-hidden="true">
        <span className="rg-lrb__row">
          {chars.map((ch, i) => (
            <span key={i} className="rg-lrb__ch" style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
        <span className="rg-lrb__row rg-lrb__row--in">
          {chars.map((ch, i) => (
            <span key={i} className="rg-lrb__ch" style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      </span>
    </>
  )

  const props = {
    className: `rg-lrb ${className}`.trim(),
    "data-variant": variant,
    "data-size": size,
    style: { "--lrb-stagger": `${stagger}ms` } as React.CSSProperties,
  }

  if (href && !disabled) {
    return (
      <a {...props} href={href}>
        {inner}
      </a>
    )
  }

  return (
    <button {...props} type="button" onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  )
}

export default LetterRollButton
