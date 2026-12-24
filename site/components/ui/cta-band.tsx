"use client"

import * as React from "react"
import "./cta-band.css"

export interface CtaBandProps {
  title?: string
  /** What happens when they click. Not a second sales pitch. */
  sub?: string
  action?: { label: string; href?: string; onClick?: () => void }
  /** A quiet escape hatch. Deliberately not a second button. */
  aside?: { label: string; href: string }
  backdrop?: React.ReactNode
  className?: string
}

export function CtaBand({
  title = "Start with one component",
  sub = "The CLI copies the files into your project. Nothing to sign up for, nothing to uninstall later.",
  action = { label: "Copy the install command", href: "#" },
  aside = { label: "Read the source first", href: "#" },
  backdrop,
  className,
}: CtaBandProps) {
  return (
    <section className={["rg-cta", className].filter(Boolean).join(" ")}>
      {backdrop ? <div className="rg-cta__bg">{backdrop}</div> : null}
      <div className="rg-cta__in">
        <h2>{title}</h2>
        <p>{sub}</p>
        <div className="rg-cta__row">
          {/**
           * Exactly one button. A closing section with two equal actions is
           * a section that has not decided what it wants, and the second
           * one measurably takes clicks from the first - so the escape
           * hatch is a link, which reads as secondary without competing.
           */}
          {action.href ? (
            <a className="rg-cta__btn" href={action.href}>{action.label}</a>
          ) : (
            <button type="button" className="rg-cta__btn" onClick={action.onClick}>
              {action.label}
            </button>
          )}
          {aside ? (
            <a className="rg-cta__aside" href={aside.href}>{aside.label}</a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default CtaBand
