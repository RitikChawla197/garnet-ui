"use client"

import * as React from "react"
import "./backdrop.css"

export type BackdropVariant =
  | "aurora"
  | "mesh"
  | "rays"
  | "grid"
  | "dots"
  | "beams"

export interface BackdropProps {
  variant?: BackdropVariant
  /**
   * fixed sits behind the whole page and does not scroll. absolute fills the
   * nearest positioned ancestor, for putting one behind a single section -
   * which needs that ancestor to be position: relative and overflow-clip.
   */
  anchor?: "fixed" | "absolute"
  /** 0 to 1. Multiplies every layer's opacity. */
  intensity?: number
  className?: string
}

/**
 * A page background is the one element guaranteed to cover every pixel and
 * sit under every other, so it is the worst possible place for a JavaScript
 * animation loop or a blur filter. Every variant here is layered gradients
 * moved by transform alone: the compositor can run the whole thing without
 * the main thread, and nothing reflows when the content above it changes.
 *
 * Softness comes from wide gradient stops rather than filter: blur, which on
 * a full-viewport element is one of the most expensive things a page can ask
 * for and produces much the same picture.
 */
const LAYERS: Record<BackdropVariant, number> = {
  aurora: 3,
  mesh: 4,
  rays: 2,
  grid: 2,
  dots: 2,
  beams: 3,
}

export function Backdrop({
  variant = "aurora",
  anchor = "fixed",
  intensity = 1,
  className,
}: BackdropProps) {
  const clamped = Math.max(0, Math.min(1, intensity))
  return (
    <div
      aria-hidden="true"
      className={["rg-bd", className].filter(Boolean).join(" ")}
      data-v={variant}
      data-anchor={anchor}
      style={{ ["--rg-bd-i" as string]: clamped }}
    >
      {Array.from({ length: LAYERS[variant] }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  )
}

export default Backdrop
