"use client"

import * as React from "react"
import "./store-badge-row.css"

export interface StoreBadge {
  id: string
  /** Small line above the name, e.g. "Download on the". */
  caption: string
  /** The store name, e.g. "App Store". */
  name: string
  href: string
  /**
   * The store's own badge artwork or glyph. Apple and Google both require
   * their official assets, so this is a slot rather than a drawn mark — pass
   * the file they give you. Omitted, a neutral download glyph is used.
   */
  icon?: React.ReactNode
}

export interface StoreBadgeRowProps {
  badges: StoreBadge[]
  size?: "sm" | "md"
  /** Small line under the row, e.g. "Free on iOS and Android". */
  note?: string
  align?: "start" | "center"
  className?: string
}

function DownloadGlyph() {
  return (
    <svg viewBox="0 0 20 20" width="19" height="19" fill="none" aria-hidden>
      <path
        d="M10 3v9m0 0 3.4-3.4M10 12 6.6 8.6M4 14.5v1A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5v-1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function StoreBadgeRow({
  badges,
  size = "md",
  note,
  align = "start",
  className = "",
}: StoreBadgeRowProps) {
  return (
    <div className={`rg-sbr ${className}`.trim()} data-align={align}>
      <div className="rg-sbr__row">
        {badges.map((b) => (
          <a key={b.id} className="rg-sbr__badge" data-size={size} href={b.href}>
            <span className="rg-sbr__icon" aria-hidden>
              {b.icon ?? <DownloadGlyph />}
            </span>
            <span className="rg-sbr__text">
              <span className="rg-sbr__caption">{b.caption}</span>
              <span className="rg-sbr__name">{b.name}</span>
            </span>
          </a>
        ))}
      </div>
      {note && <span className="rg-sbr__note">{note}</span>}
    </div>
  )
}

export default StoreBadgeRow
