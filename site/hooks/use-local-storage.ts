"use client"

import * as React from "react"

/* One emitter for the whole page. The storage event only fires in OTHER
   tabs, so without this a second component in THIS tab reading the same key
   would never hear a write. */
const listeners = new Map<string, Set<() => void>>()
const emit = (key: string) => listeners.get(key)?.forEach((fn) => fn())

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    /* Safari private mode and a blocked-cookies setting both throw on
       access rather than returning null. */
    return null
  }
}

export interface LocalStorageOptions<T> {
  serialize?: (value: T) => string
  deserialize?: (raw: string) => T
}

/**
 * State persisted to localStorage, with the three things that usually break
 * fixed: it renders on the server instead of throwing, it survives data it
 * cannot parse instead of crashing the tree, and it stays in step across
 * tabs and across components in the same tab.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: LocalStorageOptions<T> = {},
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const { serialize = JSON.stringify, deserialize = JSON.parse } = options

  const optsRef = React.useRef({ deserialize, initialValue })
  optsRef.current = { deserialize, initialValue }

  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (typeof window === "undefined") return () => {}
      let set = listeners.get(key)
      if (!set) listeners.set(key, (set = new Set()))
      set.add(onChange)
      const onStorage = (e: StorageEvent) => {
        if (e.key === key || e.key === null) onChange()
      }
      window.addEventListener("storage", onStorage)
      return () => {
        set.delete(onChange)
        if (set.size === 0) listeners.delete(key)
        window.removeEventListener("storage", onStorage)
      }
    },
    [key],
  )

  /* The snapshot is the RAW string, not the parsed value. Parsing here would
     return a new object every call and useSyncExternalStore would loop
     forever comparing them by identity. */
  const getSnapshot = React.useCallback(() => {
    if (typeof window === "undefined") return null
    return readRaw(key)
  }, [key])

  const raw = React.useSyncExternalStore(subscribe, getSnapshot, () => null)

  const value = React.useMemo(() => {
    if (raw === null) return optsRef.current.initialValue
    try {
      return optsRef.current.deserialize(raw)
    } catch {
      /* Corrupt or hand-edited data. Fall back rather than take the app
         down - a bad key in storage is not worth a blank page. */
      return optsRef.current.initialValue
    }
  }, [raw])

  const valueRef = React.useRef(value)
  valueRef.current = value

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(valueRef.current)
          : next
      try {
        window.localStorage.setItem(key, serialize(resolved))
      } catch {
        /* Quota exceeded, or storage blocked. The write is lost but the
           app keeps working. */
      }
      emit(key)
    },
    [key, serialize],
  )

  const remove = React.useCallback(() => {
    try {
      window.localStorage.removeItem(key)
    } catch {}
    emit(key)
  }, [key])

  return [value, setValue, remove]
}
