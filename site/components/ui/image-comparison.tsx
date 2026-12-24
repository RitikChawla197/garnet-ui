"use client"

import * as React from "react"
import "./image-comparison.css"

export interface ImageComparisonProps {
  /** Anything: an img, a figure, a styled panel. */
  before?: React.ReactNode
  after?: React.ReactNode
  beforeLabel?: string
  afterLabel?: string
  /** Opening position, 0 to 100. */
  defaultValue?: number
  /** Width / height. Reserves the box before any image decodes. */
  aspect?: number
  className?: string
}

/* Default content, drawn in CSS so the component ships without binding
   anyone to a photo they have to license. */
const DemoPanel = ({ kind }: { kind: "before" | "after" }) => (
  <div className="rg-ic__demo" data-kind={kind}>
    <div className="rg-ic__sky" />
    <div className="rg-ic__ridge" />
    <div className="rg-ic__ridge rg-ic__ridge--far" />
    <div className="rg-ic__sun" />
  </div>
)

export function ImageComparison({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  defaultValue = 50,
  aspect = 16 / 9,
  className,
}: ImageComparisonProps) {
  const [value, setValue] = React.useState(defaultValue)
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const id = `rg-ic-${uid}`

  return (
    <figure
      className={["rg-ic", className].filter(Boolean).join(" ")}
      style={{ ["--rg-ic-pos" as string]: `${value}%`, ["--rg-ic-aspect" as string]: String(aspect) }}
    >
      <div className="rg-ic__frame">
        <div className="rg-ic__layer">{before ?? <DemoPanel kind="before" />}</div>
        {/* Clipped from the container's own width, never the content's.
            Clipping against the image means two images of different
            intrinsic sizes stop lining up at the seam. */}
        <div className="rg-ic__layer rg-ic__layer--after">{after ?? <DemoPanel kind="after" />}</div>

        <span className="rg-ic__tag rg-ic__tag--before">{beforeLabel}</span>
        <span className="rg-ic__tag rg-ic__tag--after">{afterLabel}</span>

        <div className="rg-ic__divider" aria-hidden="true">
          <span className="rg-ic__grip">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 7l-4 5 4 5M15 7l4 5-4 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>

        {/*
          A real range input, not a div with role="slider".
          That single choice is the whole accessibility story here: arrow
          keys, Home, End, Page Up and Page Down, the announced value, and
          every assistive technology's slider affordance all arrive for
          free. Hand-rolled sliders are drag-only in practice, which means
          a keyboard user cannot operate them at all.
        */}
        <label className="rg-sr" htmlFor={id}>
          Reveal {afterLabel} over {beforeLabel}
        </label>
        <input
          id={id}
          className="rg-ic__range"
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-valuetext={`${Math.round(value)}% ${afterLabel}`}
        />
      </div>
    </figure>
  )
}
