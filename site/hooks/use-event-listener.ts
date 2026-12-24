"use client"

import * as React from "react"

/** Anything you can attach a listener to, including a ref that is still null. */
export type ListenerTarget =
  | Window
  | Document
  | HTMLElement
  | SVGElement
  | MediaQueryList
  | EventTarget
  | null
  | undefined

export type TargetLike =
  | ListenerTarget
  | React.RefObject<HTMLElement | null>
  | React.RefObject<SVGElement | null>

export interface EventListenerOptions {
  capture?: boolean
  passive?: boolean
  once?: boolean
  /** Detach without unmounting. Default true. */
  enabled?: boolean
}

/**
 * Pure. Exported so the add/remove symmetry can be tested without a DOM.
 *
 * `removeEventListener` only removes a listener whose `capture` matches the
 * one used to add it. Pass `{passive:true}` to add and a bare `false` to
 * remove and the listener stays attached forever - a leak that survives
 * unmount and is invisible until a page is slow for no reason. Both calls
 * here are built from this one function, so they cannot drift apart.
 */
export function listenerOptions(
  options: EventListenerOptions = {},
): AddEventListenerOptions {
  const { capture = false, passive, once = false } = options
  const resolved: AddEventListenerOptions = { capture, once }
  if (passive !== undefined) resolved.passive = passive
  return resolved
}

/** Pure. A ref, an element, or nothing - resolved the same way every time. */
export function resolveTarget(target: TargetLike): ListenerTarget {
  if (!target) return null
  if (typeof target === "object" && "current" in target) return target.current
  return target as ListenerTarget
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

/* Overloads so the event argument is typed from the name you pass, rather
   than widening to Event and forcing a cast at every call site. */
export function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  target?: Window | null,
  options?: EventListenerOptions,
): void
export function useEventListener<K extends keyof DocumentEventMap>(
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
  target: Document | null,
  options?: EventListenerOptions,
): void
export function useEventListener<K extends keyof HTMLElementEventMap>(
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  target: TargetLike,
  options?: EventListenerOptions,
): void
export function useEventListener(
  type: string,
  handler: (event: Event) => void,
  target?: TargetLike,
  options?: EventListenerOptions,
): void

/**
 * Attaches an event listener for the life of the component.
 *
 * The handler is held in a ref, so passing an inline arrow function - which
 * every call site does - does not detach and reattach the listener on every
 * render. That matters beyond performance: a listener added with `once`
 * would be re-armed by each reattach, and any event firing in the gap
 * between remove and add is lost outright.
 */
export function useEventListener(
  type: string,
  handler: (event: never) => void,
  target?: TargetLike,
  options: EventListenerOptions = {},
): void {
  const handlerRef = React.useRef(handler)

  /* Written before paint, so a listener that fires during the commit phase
     already sees this render's values rather than the previous render's. */
  useIsomorphicLayoutEffect(() => {
    handlerRef.current = handler
  }, [handler])

  const { capture = false, passive, once = false, enabled = true } = options

  React.useEffect(() => {
    if (!enabled) return
    /* Resolved inside the effect: a ref passed from the parent is null on
       first render and only filled in by the time effects run. */
    const node = resolveTarget(
      target === undefined ? (typeof window !== "undefined" ? window : null) : target,
    )
    if (!node?.addEventListener) return

    const resolved = listenerOptions({ capture, passive, once })
    const listener = (event: Event) => {
      ;(handlerRef.current as (e: Event) => void)(event)
    }

    node.addEventListener(type, listener, resolved)
    return () => node.removeEventListener(type, listener, resolved)
    /* `target` is read through resolveTarget, so a ref object identity is
       stable and an element passed inline re-subscribes only when it
       actually changes. */
  }, [type, target, capture, passive, once, enabled])
}
