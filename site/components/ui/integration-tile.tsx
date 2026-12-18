"use client"

import * as React from "react"
import "./integration-tile.css"

export interface IntegrationTileProps {
  name: string
  /** One line on what the integration does. */
  description?: string
  /** Logo node — an SVG or an image. Falls back to the first letter. */
  logo?: React.ReactNode
  /** Makes the tile a link. */
  href?: string
  /** Stack the logo above the text instead of beside it. */
  layout?: "row" | "stack"
  className?: string
}

/**
 * Integration Tile — the repeating unit of a partner or ecosystem grid.
 *
 * Deliberately presentational, so a marquee wall can stamp out dozens without
 * each one owning state. The logo is a node rather than a URL, so consumers
 * hand over their own SVG and keep it crisp at any size.
 */
export function IntegrationTile({
  name,
  description,
  logo,
  href,
  layout = "row",
  className = "",
}: IntegrationTileProps) {
  const body = (
    <>
      <span className="rg-itile__logo" aria-hidden="true">
        {logo ?? <span className="rg-itile__initial">{name.slice(0, 1)}</span>}
      </span>
      <span className="rg-itile__text">
        <span className="rg-itile__name">{name}</span>
        {description && <span className="rg-itile__desc">{description}</span>}
      </span>
    </>
  )

  const cls = `rg-itile ${className}`.trim()

  if (href) {
    return (
      <a className={cls} data-layout={layout} href={href}>
        {body}
      </a>
    )
  }
  return (
    <div className={cls} data-layout={layout}>
      {body}
    </div>
  )
}

export default IntegrationTile
