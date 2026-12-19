"use client"

import * as React from "react"
import { DEMOS } from "@/content/demos"

/**
 * Mounts a demo only once it is near the viewport.
 *
 * The demos are already code-split with next/dynamic, but a dynamic import
 * resolves when the component *mounts*, not when it becomes visible — and
 * the catalogue renders all 229 at once, so every chunk was resolving on
 * load. That produced a handful of long tasks while scrolling.
 *
 * rootMargin is deliberately generous: the demo is mounted well before it
 * scrolls into view, so this is invisible to the reader. Stages have fixed
 * heights, so gating adds no layout shift. If IntersectionObserver is
 * unavailable, everything mounts on the first effect — same as before.
 */
export function DemoSlot({ slug }: { slug: string }) {
  const Demo = DEMOS[slug]
  const ref = React.useRef<HTMLSpanElement>(null)
  // Must start false on BOTH sides: deriving it from IntersectionObserver
  // made the server render the demo and the client render the placeholder,
  // which React reports as a hydration mismatch. The fallback for browsers
  // without IntersectionObserver happens in the effect instead.
  const [show, setShow] = React.useState(false)

  React.useEffect(() => {
    if (show) return
    if (typeof IntersectionObserver === "undefined") {
      setShow(true)
      return
    }
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true)
          io.disconnect()
        }
      },
      { rootMargin: "600px 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [show])

  if (!Demo) return null
  if (!show) return <span ref={ref} aria-hidden="true" />
  return <Demo />
}
