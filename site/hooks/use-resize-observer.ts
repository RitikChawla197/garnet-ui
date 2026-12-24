"use client"

import * as React from "react"

export interface Size {
  width: number
  height: number
}

export interface ResizeObserverOptions {
  /** Which box to report. Default "border-box". */
  box?: "border-box" | "content-box" | "device-pixel-content-box"
  /** Skip updates smaller than this many pixels. Default 0. */
  threshold?: number
}

const EMPTY: Size = { width: 0, height: 0 }

/**
 * Element size as state.
 *
 * The error everyone has seen in their console - "ResizeObserver loop
 * completed with undelivered notifications" - is not a bug in
 * ResizeObserver. It means the callback changed layout, which produced
 * another resize, which ran the callback again, and the browser gave up
 * after a frame's worth of that. Setting React state from inside the
 * callback is exactly that pattern, because the re-render it causes can
 * resize the observed element.
 *
 * Deferring the update to the next animation frame breaks the cycle: the
 * observation finishes, the frame ends, and the state change lands in a
 * fresh one where it cannot feed back into the same delivery.
 */
export function useResizeObserver<T extends Element = HTMLDivElement>(
  options: ResizeObserverOptions = {},
): [React.RefObject<T | null>, Size] {
  const { box = "border-box", threshold = 0 } = options
  const ref = React.useRef<T | null>(null)
  const [size, setSize] = React.useState<Size>(EMPTY)
  const last = React.useRef<Size>(EMPTY)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof ResizeObserver === "undefined") return

    let raf = 0

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return

      /* contentRect is the original API and reports the CONTENT box only,
         so padding and borders are missing from it. The boxSize arrays
         are the ones that can report what was actually asked for. */
      let width: number
      let height: number
      const pick =
        box === "content-box"
          ? entry.contentBoxSize
          : box === "device-pixel-content-box"
            ? entry.devicePixelContentBoxSize
            : entry.borderBoxSize

      if (pick && pick.length > 0) {
        width = pick[0].inlineSize
        height = pick[0].blockSize
      } else {
        /* Safari reported these as a bare object rather than an array for
           a long time, and very old builds have neither. */
        width = entry.contentRect.width
        height = entry.contentRect.height
      }

      if (
        Math.abs(width - last.current.width) <= threshold &&
        Math.abs(height - last.current.height) <= threshold
      ) {
        return
      }

      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        last.current = { width, height }
        setSize({ width, height })
      })
    })

    observer.observe(el, { box })
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [box, threshold])

  return [ref, size]
}
