"use client"

import * as React from "react"
import "./label.css"

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Marks the field required — renders an asterisk with an accessible name. */
  required?: boolean
  /** Secondary text shown after the label, e.g. "optional". */
  hint?: string
}

/**
 * A form label. Deliberately plain: it exists so every other field component
 * has something consistent to pair with, and so `htmlFor` is used rather than
 * wrapping, which breaks when the control is a composite widget.
 */
export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  function Label({ required, hint, className, children, ...props }, ref) {
    return (
      <label ref={ref} className={`rg-label${className ? ` ${className}` : ""}`} {...props}>
        <span className="rg-label__text">{children}</span>
        {required ? (
          <span className="rg-label__req" aria-hidden="true">
            *
          </span>
        ) : null}
        {required ? <span className="rg-sr">(required)</span> : null}
        {hint ? <span className="rg-label__hint">{hint}</span> : null}
      </label>
    )
  },
)
