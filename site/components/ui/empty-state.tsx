"use client"

import * as React from "react"
import "./empty-state.css"

/**
 * "first" means nothing exists yet — the answer is to create something.
 * "search" means things exist but none matched — the answer is to change
 * the query. "error" means we do not know. Collapsing these into one
 * generic "No data" is why so many empty states are useless.
 */
export type EmptyKind = "first" | "search" | "error"

export interface EmptyStateProps {
  kind?: EmptyKind
  title: string
  description?: React.ReactNode
  /** The term that found nothing — quoted back on a search empty. */
  query?: string
  primary?: React.ReactNode
  secondary?: React.ReactNode
  icon?: React.ReactNode
  compact?: boolean
  className?: string
}

const ART: Record<EmptyKind, React.ReactNode> = {
  first: (
    <>
      <rect x="7" y="10" width="26" height="22" rx="3" />
      <path d="M7 16h26M20 21v7M16.5 24.5h7" />
    </>
  ),
  search: (
    <>
      <circle cx="18" cy="18" r="9" />
      <path d="M24.8 24.8 32 32" />
    </>
  ),
  error: (
    <>
      <path d="M20 8 34 32H6z" />
      <path d="M20 16v7M20 26.5v.01" />
    </>
  ),
}

export function EmptyState({
  kind = "first",
  title,
  description,
  query,
  primary,
  secondary,
  icon,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={["rg-empty", className].filter(Boolean).join(" ")}
      data-kind={kind}
      data-compact={compact || undefined}
      // Not an alert: an empty list is a state of the page, not an event,
      // and announcing it assertively interrupts for no reason.
      role="status"
    >
      <span className="rg-empty__art" aria-hidden="true">
        {icon ?? (
          <svg viewBox="0 0 40 40">{ART[kind]}</svg>
        )}
      </span>

      <h3 className="rg-empty__title">{title}</h3>

      {description || query ? (
        <p className="rg-empty__desc">
          {query ? (
            <>
              Nothing matched <strong className="rg-empty__q">{query}</strong>.{" "}
            </>
          ) : null}
          {description}
        </p>
      ) : null}

      {primary || secondary ? (
        <div className="rg-empty__actions">
          {primary ? <span className="rg-empty__primary">{primary}</span> : null}
          {secondary ? <span className="rg-empty__secondary">{secondary}</span> : null}
        </div>
      ) : null}
    </div>
  )
}

export default EmptyState
