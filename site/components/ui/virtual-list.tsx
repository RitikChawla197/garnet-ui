"use client"

import * as React from "react"
import "./virtual-list.css"

export interface VirtualListHandle {
  scrollToIndex: (index: number, align?: "start" | "center" | "end") => void
}

export interface VirtualListProps<T> {
  items: T[]
  /** Fixed px, or a function for rows that differ. */
  itemHeight: number | ((index: number, item: T) => number)
  renderItem: (item: T, index: number) => React.ReactNode
  height?: number
  /** Rows kept mounted beyond the viewport, to cover fast scrolling. */
  overscan?: number
  onEndReached?: () => void
  /** How close to the bottom counts as the end, in px. */
  endThreshold?: number
  "aria-label"?: string
  className?: string
}

function VirtualListInner<T>(
  {
    items,
    itemHeight,
    renderItem,
    height = 300,
    overscan = 4,
    onEndReached,
    endThreshold = 160,
    "aria-label": ariaLabel = "List",
    className,
  }: VirtualListProps<T>,
  ref: React.Ref<VirtualListHandle>,
) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = React.useState(0)
  const firedEnd = React.useRef(false)

  /**
   * Running offsets, computed once per items/height change. With a fixed
   * height this is arithmetic, but keeping the same prefix-sum path for
   * both means variable rows cost one pass rather than a special case
   * threaded through everything below.
   */
  const offsets = React.useMemo(() => {
    const out = new Array<number>(items.length + 1)
    out[0] = 0
    for (let i = 0; i < items.length; i++) {
      const h = typeof itemHeight === "function" ? itemHeight(i, items[i]) : itemHeight
      out[i + 1] = out[i] + h
    }
    return out
  }, [items, itemHeight])

  const total = offsets[items.length] ?? 0

  /** Binary search: the last row whose top is at or above a given offset. */
  const indexAt = React.useCallback(
    (px: number) => {
      let lo = 0
      let hi = items.length
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (offsets[mid] <= px) lo = mid + 1
        else hi = mid
      }
      return Math.max(0, lo - 1)
    },
    [items.length, offsets],
  )

  const first = Math.max(0, indexAt(scrollTop) - overscan)
  const last = Math.min(items.length, indexAt(scrollTop + height) + 1 + overscan)

  React.useImperativeHandle(
    ref,
    () => ({
      scrollToIndex(index, align = "start") {
        const el = viewportRef.current
        if (!el) return
        const i = Math.min(items.length - 1, Math.max(0, index))
        const top = offsets[i]
        const rowH = offsets[i + 1] - offsets[i]
        el.scrollTop =
          align === "center"
            ? top - height / 2 + rowH / 2
            : align === "end"
              ? top - height + rowH
              : top
      },
    }),
    [height, items.length, offsets],
  )

  function onScroll(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget
    setScrollTop(el.scrollTop)

    if (!onEndReached) return
    const remaining = total - (el.scrollTop + height)
    if (remaining <= endThreshold) {
      // Latched, so a run of scroll events does not fire a page load per frame.
      if (!firedEnd.current) {
        firedEnd.current = true
        onEndReached()
      }
    } else {
      firedEnd.current = false
    }
  }

  const rows: React.ReactNode[] = []
  for (let i = first; i < last; i++) {
    rows.push(
      <div
        key={i}
        className="rg-vl__row"
        role="listitem"
        aria-setsize={items.length}
        aria-posinset={i + 1}
        style={{
          position: "absolute",
          top: offsets[i],
          left: 0,
          right: 0,
          height: offsets[i + 1] - offsets[i],
        }}
      >
        {renderItem(items[i], i)}
      </div>,
    )
  }

  return (
    <div
      ref={viewportRef}
      className={["rg-vl", className].filter(Boolean).join(" ")}
      style={{ height }}
      role="list"
      aria-label={ariaLabel}
      // The real count, not the rendered one — otherwise assistive tech is
      // told the list is twelve items long when it has nine thousand.
      aria-rowcount={items.length}
      onScroll={onScroll}
      tabIndex={0}
    >
      <div className="rg-vl__sizer" style={{ height: total }}>
        {rows}
      </div>
    </div>
  )
}

export const VirtualList = React.forwardRef(VirtualListInner) as <T>(
  props: VirtualListProps<T> & { ref?: React.Ref<VirtualListHandle> },
) => React.ReactElement

export default VirtualList
