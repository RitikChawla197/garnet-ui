"use client"

import * as React from "react"
import "./logo-cloud.css"

export interface CloudLogo {
  name: string
  /** Natural width / height of the artwork. */
  aspect: number
  /** The artwork, drawn to fill a viewBox of `aspect` by 1. */
  art: React.ReactNode
}

export interface LogoCloudProps {
  logos?: CloudLogo[]
  title?: string
  /**
   * "area" scales every logo to the same optical weight.
   * "height" is the usual approach, kept so the difference is visible.
   */
  normalize?: "area" | "height"
  /** Target area in square pixels for normalize="area". */
  area?: number
  /** Row height in pixels for normalize="height". */
  height?: number
  className?: string
}

/* Invented marks. Real company logos are trademarks and are not ours to
   ship, and a placeholder set that looks plausible is more useful anyway:
   these deliberately span 1:1 to 5.2:1 so the normalisation has something
   to do. */
const LOGOS: CloudLogo[] = [
  {
    name: "Northwind",
    aspect: 4.2,
    art: (
      <>
        <path d="M.14.86 L.14.14 L.62.86 L.62.14" fill="none" stroke="currentColor" strokeWidth=".155" strokeLinecap="round" strokeLinejoin="round" />
        <text x=".88" y=".73" fontSize=".64" fontWeight="680" textLength="3.2" lengthAdjust="spacingAndGlyphs" fill="currentColor">NORTHWIND</text>
      </>
    ),
  },
  {
    name: "Vantor",
    aspect: 2.9,
    art: (
      <>
        <path d="M.12.14 L.38.86 L.64.14" fill="none" stroke="currentColor" strokeWidth=".155" strokeLinecap="round" strokeLinejoin="round" />
        <text x=".88" y=".74" fontSize=".66" fontWeight="640" textLength="1.9" lengthAdjust="spacingAndGlyphs" fill="currentColor">Vantor</text>
      </>
    ),
  },
  {
    name: "Helio",
    aspect: 1,
    art: (
      <>
        <circle cx=".5" cy=".38" r=".2" fill="none" stroke="currentColor" strokeWidth=".105" />
        <path d="M.5.04 v.11 M.5.61 v.11 M.08.38 h.11 M.81.38 h.11 M.19.07 l.08.08 M.73.61 l.08.08 M.81.07 l-.08.08 M.27.61 l-.08.08"
          stroke="currentColor" strokeWidth=".085" strokeLinecap="round" />
        <text x=".11" y=".95" fontSize=".23" fontWeight="650" textLength=".78" lengthAdjust="spacingAndGlyphs" fill="currentColor">HELIO</text>
      </>
    ),
  },
  {
    name: "Quadrant",
    aspect: 3.5,
    art: (
      <>
        <rect x=".12" y=".14" width=".3" height=".3" rx=".06" fill="currentColor" />
        <rect x=".46" y=".14" width=".3" height=".3" rx=".06" fill="currentColor" opacity=".45" />
        <rect x=".12" y=".48" width=".3" height=".3" rx=".06" fill="currentColor" opacity=".45" />
        <rect x=".46" y=".48" width=".3" height=".3" rx=".06" fill="currentColor" />
        <text x=".98" y=".73" fontSize=".64" fontWeight="650" textLength="2.4" lengthAdjust="spacingAndGlyphs" fill="currentColor">Quadrant</text>
      </>
    ),
  },
  {
    name: "Sable",
    aspect: 2.7,
    art: (
      <>
        <path d="M.12.84 A.27.27 0 0 1 .66.84" fill="none" stroke="currentColor" strokeWidth=".155" strokeLinecap="round" />
        <path d="M.39.84 v-.34" stroke="currentColor" strokeWidth=".125" strokeLinecap="round" />
        <text x=".9" y=".73" fontSize=".62" fontWeight="660" textLength="1.68" lengthAdjust="spacingAndGlyphs" fill="currentColor">SABLE</text>
      </>
    ),
  },
  {
    name: "Mori",
    aspect: 2.25,
    art: (
      <>
        <path d="M.13.86 L.13.14 L.39.56 L.65.14 L.65.86" fill="none" stroke="currentColor" strokeWidth=".15" strokeLinecap="round" strokeLinejoin="round" />
        <text x=".9" y=".74" fontSize=".68" fontWeight="680" textLength="1.23" lengthAdjust="spacingAndGlyphs" fill="currentColor">Mori</text>
      </>
    ),
  },
]

export function LogoCloud({
  logos = LOGOS,
  title = "Shipping with Garnet",
  normalize = "area",
  area = 4400,
  height = 26,
  className,
}: LogoCloudProps) {
  return (
    <section className={["rg-lgc", className].filter(Boolean).join(" ")}>
      {title ? <p className="rg-lgc__title">{title}</p> : null}
      <ul className="rg-lgc__row" data-mode={normalize}>
        {logos.map((l) => {
          /* A uniform HEIGHT is the usual approach and it is why logo rows
             look unbalanced: a 5:1 wordmark set to the same height as a
             1:1 monogram is five times the ink, so it shouts and the
             monogram disappears. Matching AREA instead gives every mark
             the same optical weight - w*h = area with w/h = aspect, so
             h = sqrt(area/aspect) and w = aspect*h. It is what a designer
             does by eye, as arithmetic. */
          const h = normalize === "area" ? Math.sqrt(area / l.aspect) : height
          const w = h * l.aspect
          return (
            <li key={l.name}>
              <svg
                className="rg-lgc__logo"
                viewBox={`0 0 ${l.aspect} 1`}
                width={w}
                height={h}
                role="img"
                aria-label={l.name}
                focusable="false"
              >
                {l.art}
              </svg>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
