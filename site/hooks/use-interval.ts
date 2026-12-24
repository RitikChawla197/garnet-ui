"use client"

import * as React from "react"

export interface IntervalOptions {
  /** Run once immediately instead of waiting out the first delay. */
  immediate?: boolean
  /**
   * Stop while the tab is hidden and catch up on return. Browsers clamp
   * background intervals to roughly one second, so a 100ms poll silently
   * becomes a 1s one and you never find out. Default false.
   */
  pauseWhenHidden?: boolean
  /**
   * Called on return with the number of ticks that were missed, so a
   * clock can jump to the right time rather than crawl there.
   */
  onCatchUp?: (missed: number) => void
}

export interface IntervalControls {
  paused: boolean
  pause: () => void
  resume: () => void
}

/**
 * Pure, and exported so it can be tested without timers or a document.
 *
 * How many whole ticks should have fired across `elapsed`. Used to catch
 * up after the tab was hidden; a negative or zero delay has no cadence,
 * so it reports none rather than dividing by zero.
 */
export function missedTicks(elapsed: number, delay: number): number {
  if (!Number.isFinite(elapsed) || !Number.isFinite(delay)) return 0
  if (delay <= 0 || elapsed <= 0) return 0
  return Math.floor(elapsed / delay)
}

/**
 * setInterval as a hook.
 *
 * Passing an inline arrow to setInterval captures the props and state of
 * the render that created it, and the interval is never recreated, so it
 * logs the same stale values forever. Moving the callback into the
 * dependency array fixes the staleness and breaks the cadence instead:
 * the interval is torn down and restarted on every render, so it fires
 * late, or never, whenever renders come faster than the delay.
 *
 * The callback lives in a ref, so the timer is created once per delay and
 * always calls the latest function.
 */
export function useInterval(
  callback: () => void,
  delay: number | null,
  options: IntervalOptions = {},
): IntervalControls {
  const { immediate = false, pauseWhenHidden = false, onCatchUp } = options

  const savedCallback = React.useRef(callback)
  const catchUpRef = React.useRef(onCatchUp)
  const [paused, setPaused] = React.useState(false)
  const hiddenAt = React.useRef<number | null>(null)

  React.useEffect(() => {
    savedCallback.current = callback
  }, [callback])
  React.useEffect(() => {
    catchUpRef.current = onCatchUp
  }, [onCatchUp])

  /* null is the documented way to stop. It is distinct from 0, which is
     a real delay meaning "as fast as the browser allows". */
  const active = delay !== null && !paused

  React.useEffect(() => {
    if (!active) return
    if (immediate) savedCallback.current()
    const id = setInterval(() => savedCallback.current(), delay as number)
    return () => clearInterval(id)
    /* `immediate` is deliberately not a dependency: changing it should
       not restart a running interval and fire an extra tick. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [delay, active])

  React.useEffect(() => {
    if (!pauseWhenHidden || typeof document === "undefined") return
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now()
        setPaused(true)
      } else {
        const since = hiddenAt.current
        hiddenAt.current = null
        setPaused(false)
        if (since != null && delay) {
          const missed = missedTicks(Date.now() - since, delay)
          if (missed > 0) catchUpRef.current?.(missed)
        }
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [pauseWhenHidden, delay])

  return {
    paused,
    pause: React.useCallback(() => setPaused(true), []),
    resume: React.useCallback(() => setPaused(false), []),
  }
}
