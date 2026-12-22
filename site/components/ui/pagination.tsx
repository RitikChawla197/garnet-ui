"use client"

import * as React from "react"
import "./pagination.css"

export interface PaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Pages either side of the current one. */
  siblings?: number
  /** Show a jump-to field once there are more pages than this. */
  jumpAfter?: number
  disabled?: boolean
  "aria-label"?: string
  className?: string
}

type Slot = number | "gap-left" | "gap-right"

/**
 * Always the same number of slots, whichever page you are on. Naive
 * implementations grow and shrink as ellipses appear and disappear, so the
 * Next button slides under the cursor exactly as you reach for it.
 */
export function pageSlots(page: number, pageCount: number, siblings = 1): Slot[] {
  const window = siblings * 2 + 5 // first, last, two gaps, current + siblings
  if (pageCount <= window) {
    return Array.from({ length: pageCount }, (_, i) => i + 1)
  }

  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, pageCount)
  const showLeftGap = left > 3
  const showRightGap = right < pageCount - 2

  if (!showLeftGap && showRightGap) {
    const count = window - 2
    return [...Array.from({ length: count }, (_, i) => i + 1), "gap-right", pageCount]
  }

  if (showLeftGap && !showRightGap) {
    const count = window - 2
    return [
      1,
      "gap-left",
      ...Array.from({ length: count }, (_, i) => pageCount - count + 1 + i),
    ]
  }

  if (showLeftGap && showRightGap) {
    return [
      1,
      "gap-left",
      ...Array.from({ length: right - left + 1 }, (_, i) => left + i),
      "gap-right",
      pageCount,
    ]
  }

  return Array.from({ length: pageCount }, (_, i) => i + 1)
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblings = 1,
  jumpAfter = 20,
  disabled = false,
  "aria-label": ariaLabel = "Pagination",
  className,
}: PaginationProps) {
  const [jump, setJump] = React.useState("")
  const slots = React.useMemo(() => pageSlots(page, pageCount, siblings), [page, pageCount, siblings])

  const go = (n: number) => {
    const next = Math.min(pageCount, Math.max(1, n))
    if (next !== page) onPageChange(next)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (disabled) return
    if (e.key === "ArrowRight") {
      e.preventDefault()
      go(page + 1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      go(page - 1)
    } else if (e.key === "Home") {
      e.preventDefault()
      go(1)
    } else if (e.key === "End") {
      e.preventDefault()
      go(pageCount)
    }
  }

  return (
    <nav
      className={["rg-pg", className].filter(Boolean).join(" ")}
      aria-label={ariaLabel}
      data-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        className="rg-pg__arrow"
        disabled={disabled || page <= 1}
        aria-label="Previous page"
        onClick={() => go(page - 1)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
      </button>

      <ol className="rg-pg__list">
        {slots.map((s, i) =>
          typeof s === "number" ? (
            <li key={s}>
              <button
                type="button"
                className="rg-pg__page"
                data-on={s === page ? "" : undefined}
                disabled={disabled}
                aria-current={s === page ? "page" : undefined}
                aria-label={`Page ${s}${s === page ? ", current page" : ""}`}
                onClick={() => go(s)}
              >
                {s}
              </button>
            </li>
          ) : (
            <li key={`${s}-${i}`} className="rg-pg__gap" aria-hidden="true">
              …
            </li>
          ),
        )}
      </ol>

      <button
        type="button"
        className="rg-pg__arrow"
        disabled={disabled || page >= pageCount}
        aria-label="Next page"
        onClick={() => go(page + 1)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
      </button>

      {pageCount > jumpAfter ? (
        <form
          className="rg-pg__jump"
          onSubmit={(e) => {
            e.preventDefault()
            const n = Number(jump)
            if (!Number.isNaN(n) && jump.trim() !== "") go(n)
            setJump("")
          }}
        >
          <label className="rg-sr" htmlFor="rg-pg-jump">
            Go to page
          </label>
          <input
            id="rg-pg-jump"
            type="text"
            inputMode="numeric"
            placeholder="Go to"
            value={jump}
            disabled={disabled}
            onChange={(e) => setJump(e.target.value.replace(/\D/g, ""))}
          />
        </form>
      ) : null}

      <span className="rg-sr" aria-live="polite">
        Page {page} of {pageCount}
      </span>
    </nav>
  )
}

export default Pagination
