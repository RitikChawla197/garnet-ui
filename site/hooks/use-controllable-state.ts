"use client"

import * as React from "react"

export interface ControllableOptions<T> {
  /** Supplied by the parent. Its presence is what makes this controlled. */
  value?: T
  /** Used when uncontrolled. Read once, on the first render. */
  defaultValue: T
  onChange?: (value: T) => void
}

export type SetControllable<T> = (next: T | ((previous: T) => T)) => void

/**
 * Pure. Exported so the rule can be tested without a component.
 *
 * A prop makes a component controlled when it is present and not
 * undefined. `null` counts as controlled - it is a value a parent can
 * legitimately hold, and treating it as absent is why a cleared select
 * silently reverts to its internal state.
 */
export function isControlled<T>(value: T | undefined): boolean {
  return value !== undefined
}


export interface ChangeDecision<T> {
  /** The value after resolving an updater function. */
  value: T
  /** Whether the uncontrolled copy should be written. */
  writeInternal: boolean
  /** Whether onChange should fire. */
  notify: boolean
}

/**
 * Pure. The whole contract of this hook in one function, so it can be
 * tested without rendering anything.
 *
 * Three rules, and the hand-rolled version usually misses at least one:
 * an updater function resolves against the CURRENT value; a change to
 * the value it already has does nothing at all; and while controlled,
 * the internal copy is never written.
 */
export function resolveChange<T>(
  next: T | ((previous: T) => T),
  current: T,
  controlled: boolean,
): ChangeDecision<T> {
  const value =
    typeof next === "function" ? (next as (previous: T) => T)(current) : next

  if (Object.is(value, current)) {
    return { value, writeInternal: false, notify: false }
  }
  return { value, writeInternal: !controlled, notify: true }
}

/**
 * One state value that works whether or not the parent controls it.
 *
 * Every component that takes both `value` and `defaultValue` needs this,
 * and the hand-rolled version gets three things wrong:
 *
 * - it calls onChange with the new value but forgets that a controlled
 *   parent may refuse the change, so the internal copy drifts;
 * - it does not accept an updater function, so `setOpen(o => !o)` either
 *   throws or stores the function itself;
 * - it reads `value !== undefined` once and captures it, so a component
 *   that becomes controlled later keeps writing to its own state.
 */
export function useControllableState<T>(
  options: ControllableOptions<T>,
): [T, SetControllable<T>] {
  const { value, defaultValue, onChange } = options

  const [internal, setInternal] = React.useState<T>(defaultValue)
  const controlled = isControlled(value)
  const current = controlled ? (value as T) : internal

  /* Held in a ref so the returned setter is stable: a setter that changes
     identity on every render defeats the memoisation of everything it is
     passed to, which is most of the component tree below it. */
  const onChangeRef = React.useRef(onChange)
  React.useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  /* The latest value, so the updater form resolves against what is on
     screen now rather than what was captured when the setter was made. */
  const currentRef = React.useRef(current)
  currentRef.current = current

  /* Read through a ref as well, so a component that becomes controlled
     after mount stops writing to its own state from that render on. */
  const controlledRef = React.useRef(controlled)
  controlledRef.current = controlled

  const setValue = React.useCallback<SetControllable<T>>((next) => {
    /* The decision is made by the pure function above, so what ships is
       what the tests check rather than a second copy of the rules. */
    const { value: resolved, writeInternal, notify } = resolveChange(
      next,
      currentRef.current,
      controlledRef.current,
    )
    if (writeInternal) setInternal(resolved)
    if (notify) onChangeRef.current?.(resolved)
  }, [])

  return [current, setValue]
}
