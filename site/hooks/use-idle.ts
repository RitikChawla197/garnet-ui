"use client"

import * as React from "react"

export interface IdleOptions {
  /** Events that count as activity. */
  events?: string[]
  /**
   * Ignore activity for this long after recording some. Without it a
   * pointermove handler runs React state updates sixty times a second
   * and the idle timer becomes the slowest thing on the page.
   */
  throttle?: number
  /** Treat a hidden tab as idle immediately. Default false. */
  idleWhenHidden?: boolean
  /** Start idle rather than active. Default false. */
  initialState?: boolean
}

const DEFAULT_EVENTS = [
  "pointerdown",
  "pointermove",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
]

/**
 * Pure, and exported so the boundary can be tested without timers.
 *
 * Idle is `now - last >= timeout`, not `>`. A timeout of 0 means
 * "already idle", which is what a caller passing 0 means, rather than
 * "never idle".
 */
export function isIdle(lastActivityAt: number, now: number, timeout: number): boolean {
  if (!Number.isFinite(lastActivityAt) || !Number.isFinite(now) || !Number.isFinite(timeout)) {
    return false
  }
  if (timeout <= 0) return true
  return now - lastActivityAt >= timeout
}

export interface IdleState {
  idle: boolean
  /** Epoch ms of the last activity. Useful for "last seen" copy. */
  lastActive: number
  /** Force the timer back to zero, e.g. after a background save. */
  reset: () => void
}

/**
 * Reports whether the user has stopped interacting.
 *
 * The usual implementation listens for pointermove and calls setState on
 * every one of them, which re-renders the subscribing component - and
 * everything under it - continuously while the mouse is moving. The
 * activity timestamp lives in a ref here, and only the idle boolean is
 * state, so a moving mouse costs one ref write.
 */
export function useIdle(timeout = 60_000, options: IdleOptions = {}): IdleState {
  const {
    events = DEFAULT_EVENTS,
    throttle = 500,
    idleWhenHidden = false,
    initialState = false,
  } = options

  const [idle, setIdle] = React.useState(initialState)
  const lastRef = React.useRef(Date.now())
  const [lastActive, setLastActive] = React.useState(lastRef.current)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const key = events.join(",")

  React.useEffect(() => {
    if (typeof window === "undefined") return

    const schedule = () => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setIdle(true), timeout)
    }

    let lastSeen = 0
    const onActivity = () => {
      const now = Date.now()
      /* The throttle guards the state update, not the timestamp: the
         timer still has to be pushed back on every event or the user
         goes idle mid-interaction. */
      lastRef.current = now
      schedule()
      if (now - lastSeen < throttle) return
      lastSeen = now
      setIdle(false)
      setLastActive(now)
    }

    const opts = { passive: true, capture: true } as const
    for (const e of key.split(",")) window.addEventListener(e, onActivity, opts)

    const onVisibility = () => {
      if (document.hidden && idleWhenHidden) {
        if (timer.current) clearTimeout(timer.current)
        setIdle(true)
      } else if (!document.hidden) {
        onActivity()
      }
    }
    document.addEventListener("visibilitychange", onVisibility)

    schedule()
    return () => {
      for (const e of key.split(",")) window.removeEventListener(e, onActivity, opts)
      document.removeEventListener("visibilitychange", onVisibility)
      if (timer.current) clearTimeout(timer.current)
    }
  }, [key, timeout, throttle, idleWhenHidden])

  const reset = React.useCallback(() => {
    const now = Date.now()
    lastRef.current = now
    setLastActive(now)
    setIdle(false)
  }, [])

  return { idle, lastActive, reset }
}
