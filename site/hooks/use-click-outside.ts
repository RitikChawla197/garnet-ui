"use client"

import * as React from "react"

type AnyRef = React.RefObject<HTMLElement | null>

/**
 * Calls back when a pointer goes down outside every ref you pass.
 *
 * Listens on pointerdown rather than click. A click only lands once the
 * button is released over the same element, so a press that starts outside
 * and drifts in - or content that reflows mid-press - either fires late or
 * not at all. pointerdown also covers mouse, touch and pen in one listener
 * instead of the usual mousedown + touchstart pair.
 *
 * Accepts several refs because a dropdown rendered through a portal is
 * visually inside the menu but a DOM sibling of it, so a single ref would
 * treat clicking your own menu as clicking away.
 */
export function useClickOutside(
  refs: AnyRef | AnyRef[],
  handler: (event: PointerEvent) => void,
  enabled = true,
) {
  const handlerRef = React.useRef(handler)
  handlerRef.current = handler

  const list = React.useMemo(() => (Array.isArray(refs) ? refs : [refs]), [refs])

  React.useEffect(() => {
    if (!enabled) return

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return

      /* An element removed from the DOM by this very interaction is not
         "outside" - it was inside until a moment ago. Treating it as
         outside closes menus on their own item clicks. */
      if (target instanceof Element && !target.isConnected) return

      for (const ref of list) {
        const el = ref.current
        if (el && (el === target || el.contains(target))) return
      }
      handlerRef.current(event)
    }

    /* Capture phase, so a stopPropagation() inside the tree cannot silently
       disable dismissal. */
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [list, enabled])
}
