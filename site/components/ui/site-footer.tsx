"use client"

import * as React from "react"
import "./site-footer.css"

export interface FooterColumn {
  heading: string
  links: { label: string; href: string }[]
}

export interface SiteFooterProps {
  brand?: string
  blurb?: string
  columns?: FooterColumn[]
  /**
   * Passed in, never read from the clock. new Date() during prerender makes
   * the whole route dynamic and makes the server and client disagree on New
   * Year's Eve - so the year is a build-time value you set.
   */
  year?: number
  legal?: { label: string; href: string }[]
  className?: string
}

const COLUMNS: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Components", href: "#" }, { label: "Blocks", href: "#" }, { label: "Templates", href: "#" }, { label: "Changelog", href: "#" }] },
  { heading: "Resources", links: [{ label: "Documentation", href: "#" }, { label: "Figma library", href: "#" }, { label: "Accessibility", href: "#" }] },
  { heading: "Project", links: [{ label: "GitHub", href: "#" }, { label: "Issues", href: "#" }, { label: "Licence", href: "#" }] },
]

export function SiteFooter({
  brand = "Garnet UI",
  blurb = "The interface details nobody ships, given away.",
  columns = COLUMNS,
  year = 2026,
  legal = [{ label: "Privacy", href: "#" }, { label: "Terms", href: "#" }],
  className,
}: SiteFooterProps) {
  return (
    <footer className={["rg-ft", className].filter(Boolean).join(" ")}>
      <div className="rg-ft__in">
        <div className="rg-ft__brand">
          <p className="rg-ft__name">{brand}</p>
          <p className="rg-ft__blurb">{blurb}</p>
        </div>

        {columns.map((col) => (
          /* One nav per column, each labelled by its own heading, so a
             screen reader can jump between them. A single unlabelled nav
             holding every link is a wall. */
          <nav key={col.heading} className="rg-ft__col" aria-label={col.heading}>
            <h2>{col.heading}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="rg-ft__bar">
        <p>
          {brand} &copy; {year}
        </p>
        <ul>
          {legal.map((l) => (
            <li key={l.label}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}

export default SiteFooter
