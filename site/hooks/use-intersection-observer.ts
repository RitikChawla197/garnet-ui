"use client"

import * as React from "react"

export interface IntersectionOptions {
  root?: Element | null
  rootMargin?: string
  threshold?: number | number[]
  /** Stop observing after the first time it becomes visible. */
  freezeOnceVisible?: boolean
}

/**
 * Observes an element and reports whether it is on screen.
 *
 * The thing that usually goes wrong is the dependency array: passing
 * `threshold: [0, 0.5, 1]` inline creates a new array every render, so the
 * effect tears the observer down and builds a new one on every render. The
 * array is serialised here so the observer is rebuilt only when the values
 * actually change.
 *
 * `freezeOnceVisible` is for reveal-on-scroll, where continuing to observe
 * after the element has appeared is pure cost - most implementations leave
 * the observer running for the life of the page.
 */
export function useIntersectionObserver<T extends Element = HTMLDivElement>(
  options: IntersectionOptions = {},
): [React.RefObject<T | null>, boolean, IntersectionObserverEntry | null] {
  const { root = null, rootMargin = "0px", threshold = 0, freezeOnceVisible = false } = options

  const ref = React.useRef<T | null>(null)
  const [entry, setEntry] = React.useState<IntersectionObserverEntry | null>(null)
  const frozen = React.useRef(false)

  const thresholdKey = Array.isArray(threshold) ? threshold.join(",") : String(threshold)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (freezeOnceVisible && frozen.current) return
    if (typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      (entries) => {
        const next = entries[entries.length - 1]
        if (!next) return
        setEntry(next)
        if (freezeOnceVisible && next.isIntersecting) {
          frozen.current = true
          observer.disconnect()
        }
      },
      {
        root,
        rootMargin,
        threshold: thresholdKey.includes(",")
          ? thresholdKey.split(",").map(Number)
          : Number(thresholdKey),
      },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [root, rootMargin, thresholdKey, freezeOnceVisible])

  return [ref, entry?.isIntersecting ?? false, entry]
}
