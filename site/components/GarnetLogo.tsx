"use client"

import * as React from "react"

/** Outer silhouette of the full mark — one closed path, genus 0. */
const SIL_FULL =
  "M32 4 L56 18 L46 22.5 L32 16.5 L19 24 L19 40 L32 47.5 L45 40 L33 40 L28.5 36 L33 32 L56 32 L56 46 L32 60 L8 46 L8 18 Z"

/** Small-size silhouette — wider mouth, bolder walls, blunt crossbar. */
const SIL_COMPACT =
  "M32 4 L56 18 L46 21.5 L32 17 L20 24 L20 40 L32 47 L44 40 L31 40 L31 32 L56 32 L56 46 L32 60 L8 46 L8 18 Z"

const FACETS_FULL: Array<[string, string]> = [
  ["32,4 32,10.25 13.5,21 8,18", "#FDA4AF"],
  ["32,10.25 32,16.5 19,24 13.5,21", "#E11D48"],
  ["32,4 56,18 51,20.25 32,10.25", "#FB7185"],
  ["32,10.25 51,20.25 46,22.5 32,16.5", "#BE123C"],
  ["8,18 13.5,21 13.5,43 8,46", "#F43F5E"],
  ["13.5,21 19,24 19,40 13.5,43", "#9F1239"],
  ["8,46 13.5,43 32,53.75 32,60", "#BE123C"],
  ["13.5,43 19,40 32,47.5 32,53.75", "#E11D48"],
  ["32,60 32,53.75 50.5,43 56,46", "#6D0D2A"],
  ["32,53.75 32,47.5 45,40 50.5,43", "#9F1239"],
  ["56,46 50.5,43 50.5,36 56,32", "#881337"],
  ["50.5,43 45,40 50.5,36", "#BE123C"],
  ["56,32 50.5,36 28.5,36 33,32", "#FB7185"],
  ["50.5,36 45,40 33,40 28.5,36", "#881337"],
]

const FACETS_COMPACT: Array<[string, string]> = [
  ["32,4 56,18 46,21.5 32,17 20,24 8,18", "#FB7185"],
  ["8,18 20,24 20,40 8,46", "#E11D48"],
  ["8,46 20,40 32,47 32,60", "#BE123C"],
  ["32,60 32,47 44,40 56,46", "#881337"],
  ["56,46 44,40 44,32 56,32", "#9F1239"],
  ["44,32 44,40 31,40 31,32", "#F43F5E"],
]

export interface GarnetLogoProps extends React.SVGProps<SVGSVGElement> {
  /**
   * `auto` (default) picks by size: faceted at 24px+, compact below.
   * `solid` is the silhouette in one garnet fill — the most legible at tiny sizes.
   * `mono` inherits currentColor.
   */
  variant?: "auto" | "full" | "compact" | "solid" | "mono"
  /** Specular sweep, clipped to the silhouette. */
  shine?: "none" | "hover" | "loop"
  /** Loop cycle duration in seconds when `shine="loop"`. Defaults to 3s. */
  shineInterval?: number
  size?: number
}

/**
 * Garnet UI — the G-Prism.
 * Geometry by Mahi. Every variant derives from one of two closed silhouettes,
 * so nothing can drift out of sync.
 */
export function GarnetLogo({
  variant = "auto",
  shine = "none",
  shineInterval = 3,
  size = 32,
  className,
  ...props
}: GarnetLogoProps) {
  const uid = React.useId().replace(/:/g, "")
  const resolved = variant === "auto" ? (size >= 24 ? "full" : "compact") : variant
  const compact = resolved === "compact" || resolved === "solid"
  const sil = compact ? SIL_COMPACT : SIL_FULL
  const facets = resolved === "compact" ? FACETS_COMPACT : resolved === "full" ? FACETS_FULL : null
  const loopSec = Math.max(2, shineInterval)
  const sweepPct = Math.min(60, Math.max(10, Math.round((1.8 / loopSec) * 1000) / 10))
  const fadeOutPct = Math.min(99, sweepPct + 2)
  const loopKeyframes = `0%{transform:translateX(-18px);opacity:0}2%{opacity:1}${sweepPct}%{transform:translateX(96px);opacity:1}${fadeOutPct}%,100%{transform:translateX(96px);opacity:0}`

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={className}
      role="img"
      aria-label="Garnet UI"
      {...props}
    >
      {shine !== "none" && (
        <style>{`
          .gl-${uid}-sheen{opacity:0}
          ${shine === "loop"
            ? `.gl-${uid}-sheen{animation:gl-${uid} ${loopSec}s linear infinite}`
            : `.gl-${uid}-root:hover .gl-${uid}-sheen{opacity:1;animation:gl-${uid} 1.4s ease-in-out}`}
          @keyframes gl-${uid}{${shine === "loop" ? loopKeyframes : "0%{transform:translateX(-18px)}100%{transform:translateX(96px)}"}}
          @media (prefers-reduced-motion:reduce){.gl-${uid}-sheen{animation:none;opacity:0}}
        `}</style>
      )}

      <defs>
        <path id={`sil-${uid}`} d={sil} />
        <clipPath id={`clip-${uid}`}>
          <use href={`#sil-${uid}`} />
        </clipPath>
        {shine !== "none" && (
          <linearGradient id={`sheen-${uid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".7" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        )}
      </defs>

      <g className={`gl-${uid}-root`} clipPath={`url(#clip-${uid})`}>
        {facets ? (
          facets.map(([points, fill], i) => <polygon key={i} points={points} fill={fill} />)
        ) : (
          <use href={`#sil-${uid}`} fill={resolved === "mono" ? "currentColor" : "#c01c3c"} />
        )}

        {shine !== "none" && (
          <g transform="skewX(-16)">
            <rect
              className={`gl-${uid}-sheen`}
              x="-20"
              y="-14"
              width="18"
              height="96"
              fill={`url(#sheen-${uid})`}
            />
          </g>
        )}
      </g>
    </svg>
  )
}

export default GarnetLogo
