"use client"

import * as React from "react"

/**
 * A media query as React state.
 *
 * The usual implementation returns false during render on the server and
 * corrects itself in an effect, which means a desktop layout paints for one
 * frame on a phone and React logs a hydration mismatch. useSyncExternalStore
 * is the primitive for exactly this: it takes a separate server snapshot, so
 * the server renders a value you chose rather than a wrong one.
 *
 * `defaultValue` is what the server and the first client render both see.
 * Setting it to the likelier case for the query is the point - a
 * `(max-width: 640px)` query on a mobile-first product should default true.
 */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {}
      const list = window.matchMedia(query)
      /* addListener is the Safari < 14 spelling. It is deprecated, not
         absent, and dropping it breaks a browser people still use. */
      if (list.addEventListener) {
        list.addEventListener("change", onChange)
        return () => list.removeEventListener("change", onChange)
      }
      list.addListener(onChange)
      return () => list.removeListener(onChange)
    },
    [query],
  )

  const getSnapshot = React.useCallback(() => {
    if (typeof window === "undefined" || !window.matchMedia) return defaultValue
    return window.matchMedia(query).matches
  }, [query, defaultValue])

  const getServerSnapshot = React.useCallback(() => defaultValue, [defaultValue])

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
