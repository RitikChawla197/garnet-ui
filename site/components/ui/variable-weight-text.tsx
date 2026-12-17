"use client"

import * as React from "react"
import "./variable-weight-text.css"
import { motion, useReducedMotion } from "motion/react"

export interface VariableWeightTextProps {
  text?: string
  minWeight?: number
  maxWeight?: number
  className?: string
}

const FONT_SPRING = { type: "spring", stiffness: 420, damping: 28, mass: 0.5 } as const
const INSTANT = { duration: 0 } as const

/**
 * Variable Font Weight Animation — Morphs font-variation-settings weight and
 * micro-spacing per character smoothly along a pointer proximity wave.
 */
export function VariableWeightText({
  text = "Garnet Tactile Motion",
  minWeight = 320,
  maxWeight = 780,
  className = "",
}: VariableWeightTextProps) {
  const reduced = Boolean(useReducedMotion())
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null)
  const chars = React.useMemo(() => text.split(""), [text])

  return (
    <div className={`rg-vwt ${className}`.trim()}>
      <div
        className="rg-vwt__line"
        onMouseLeave={() => setHoverIdx(null)}
        aria-label={text}
      >
        {chars.map((ch, i) => {
          const dist = hoverIdx === null ? 99 : Math.abs(hoverIdx - i)
          const inf = reduced || hoverIdx === null ? 0 : Math.exp(-(dist * dist) / 4.2)
          const w = Math.round(minWeight + inf * (maxWeight - minWeight))
          const lit = inf > 0.45

          return (
            <motion.span
              key={i}
              className="rg-vwt__char"
              data-lit={lit ? "on" : undefined}
              onMouseEnter={() => setHoverIdx(i)}
              animate={
                reduced
                  ? undefined
                  : {
                      fontWeight: w,
                      scale: 1 + inf * 0.12,
                      y: -inf * 2,
                    }
              }
              transition={reduced ? INSTANT : FONT_SPRING}
              style={{ fontVariationSettings: `"wght" ${w}` }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          )
        })}
      </div>
      <span className="rg-vwt__hint">Hover letters to morph weight axis</span>
    </div>
  )
}

export default VariableWeightText
