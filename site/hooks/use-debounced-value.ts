"use client"

import * as React from "react"

export interface DebouncedValueOptions {
  /** Emit the first change immediately, then settle. Default false. */
  leading?: boolean
  /** Emit at least this often while changes keep arriving. */
  maxWait?: number
}

export interface Debounced<T> {
  value: T
  /** True while a change is waiting - for a "typing..." hint. */
  pending: boolean
  /** Emit the waiting value now. */
  flush: () => void
  /** Drop the waiting value and keep the current one. */
  cancel: () => void
}

/**
 * Debounces a VALUE rather than a callback.
 *
 * Debouncing a callback is where the stale closure comes from: the
 * debounced function is created once and captures whatever props and state
 * existed at that moment, so it fires later with values that have since
 * moved on. A debounced value has nothing to capture - it is just state
 * arriving late - so the problem cannot occur.
 */
export function useDebouncedValue<T>(
  input: T,
  delay = 300,
  options: DebouncedValueOptions = {},
): Debounced<T> {
  const { leading = false, maxWait } = options

  const [value, setValue] = React.useState(input)
  const [pending, setPending] = React.useState(false)

  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const maxTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = React.useRef(input)
  const primed = React.useRef(false)

  latest.current = input

  const clear = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    if (maxTimer.current) clearTimeout(maxTimer.current)
    timer.current = null
    maxTimer.current = null
  }, [])

  const commit = React.useCallback(() => {
    clear()
    setValue(latest.current)
    setPending(false)
  }, [clear])

  React.useEffect(() => {
    /* The first render is not a change, so it must not start a timer or
       burn the leading edge. */
    if (!primed.current) {
      primed.current = true
      return
    }

    if (leading && !timer.current) {
      setValue(input)
      setPending(false)
    } else {
      setPending(true)
    }

    timer.current = setTimeout(commit, delay)

    /* Without maxWait, continuous typing never settles - the timer is
       pushed back on every keystroke and nothing is ever emitted. */
    if (maxWait && !maxTimer.current) {
      maxTimer.current = setTimeout(commit, maxWait)
    }

    return () => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = null
    }
  }, [input, delay, leading, maxWait, commit])

  /* Unmount clears everything, including the maxWait timer that the effect
     above deliberately leaves running between changes. */
  React.useEffect(() => clear, [clear])

  return {
    value,
    pending,
    flush: commit,
    cancel: React.useCallback(() => {
      clear()
      setPending(false)
    }, [clear]),
  }
}
