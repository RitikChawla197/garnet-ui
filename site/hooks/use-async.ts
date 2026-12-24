"use client"

import * as React from "react"
import {
  asyncReducer,
  initialAsyncState,
  type AsyncOptions,
  type AsyncState,
} from "@/lib/async-state"

export interface UseAsyncOptions<T> extends AsyncOptions {
  /** Run once on mount. Default false - call run() yourself. */
  immediate?: boolean
  initialData?: T
}

export interface UseAsyncResult<T> extends AsyncState<T> {
  run: (...args: unknown[]) => Promise<T | undefined>
  cancel: () => void
  reset: () => void
  isPending: boolean
}

/**
 * Runs an async function and keeps the result, without the three bugs
 * every hand-rolled version has.
 *
 * The important one is the race: fire request A, then B; A is slower
 * and resolves last, so its answer overwrites B's and the screen shows
 * the result of a query the user already moved on from. Debouncing the
 * input makes it rarer and does not fix it.
 */
export function useAsync<T>(
  fn: (signal: AbortSignal, ...args: unknown[]) => Promise<T>,
  options: UseAsyncOptions<T> = {},
): UseAsyncResult<T> {
  const { immediate = false, initialData, keepPreviousData = true } = options

  const [state, setState] = React.useState<AsyncState<T>>(() =>
    initialAsyncState<T>(initialData),
  )
  const seqRef = React.useRef(0)
  const abortRef = React.useRef<AbortController | null>(null)
  const mounted = React.useRef(true)
  const fnRef = React.useRef(fn)
  fnRef.current = fn

  React.useEffect(
    () => () => {
      mounted.current = false
      abortRef.current?.abort()
    },
    [],
  )

  const dispatch = React.useCallback(
    (event: Parameters<typeof asyncReducer<T>>[1]) => {
      /* Dropped after unmount rather than warned about: a resolution
         arriving for a component that is gone is normal, not a bug. */
      if (!mounted.current) return
      setState((s) => asyncReducer(s, event, { keepPreviousData }))
    },
    [keepPreviousData],
  )

  const run = React.useCallback(
    async (...args: unknown[]) => {
      /* The previous run is aborted AND superseded. Aborting alone is
         not enough - a fetch already past the network cannot be
         un-resolved, which is why the sequence check exists as well. */
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      const seq = ++seqRef.current
      dispatch({ type: "start", seq })
      try {
        const data = await fnRef.current(controller.signal, ...args)
        dispatch({ type: "resolve", seq, data })
        return data
      } catch (error) {
        /* An abort is not a failure; it is this hook's own doing. */
        if (controller.signal.aborted) return undefined
        dispatch({ type: "reject", seq, error })
        return undefined
      }
    },
    [dispatch],
  )

  const cancel = React.useCallback(() => {
    abortRef.current?.abort()
    dispatch({ type: "cancel" })
  }, [dispatch])

  const reset = React.useCallback(() => {
    abortRef.current?.abort()
    dispatch({ type: "reset" })
  }, [dispatch])

  const ranOnce = React.useRef(false)
  React.useEffect(() => {
    if (!immediate || ranOnce.current) return
    ranOnce.current = true
    void run()
  }, [immediate, run])

  return { ...state, run, cancel, reset, isPending: state.status === "pending" }
}
