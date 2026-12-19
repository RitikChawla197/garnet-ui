"use client"

import * as React from "react"
import Link from "next/link"
import { useReducedMotion } from "motion/react"
import { TEMPLATES } from "@/content/templates"

/** Templates as a plain index; the plate follows the pointer on hover.
 *  `limit` trims the list for the home page. Rows open in a new tab, the
 *  same as the cards on /templates — a template is a full-page takeover,
 *  so you shouldn't lose your place to look at one. */
export function GarnetIndex({ limit }: { limit?: number }) {
  const reduce = useReducedMotion()
  const [peek, setPeek] = React.useState<{ src: string } | null>(null)
  const peekRef = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef(0)

  const move = React.useCallback((e: React.MouseEvent) => {
    if (reduce) return
    const x = e.clientX
    const y = e.clientY
    if (frame.current) return
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0
      const el = peekRef.current
      if (!el) return
      const w = el.offsetWidth
      const h = el.offsetHeight
      const left = Math.min(x + 24, window.innerWidth - w - 14)
      const top = Math.min(Math.max(y - h / 2, 14), window.innerHeight - h - 14)
      el.style.transform = `translate3d(${left}px, ${top}px, 0)`
    })
  }, [reduce])

  React.useEffect(() => () => {
    if (frame.current) window.cancelAnimationFrame(frame.current)
  }, [])

  return (
    <div className="gx-index" onMouseMove={move}>
      {(limit ? TEMPLATES.slice(0, limit) : TEMPLATES).map((t, i) => (
        <Link
          key={t.slug}
          href={`/templates/${t.slug}`}
          className="gx-index__row"
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => !reduce && setPeek({ src: t.preview })}
          onMouseLeave={() => setPeek(null)}
        >
          <span className="gx-index__no">{String(i + 1).padStart(2, "0")}</span>
          <span className="gx-index__name">{t.title}</span>
          <span className="gx-index__tag">{t.tagline}</span>
          <span className="gx-index__arrow" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
            </svg>
          </span>
        </Link>
      ))}

      {peek ? (
        <div className="gx-index__peek" ref={peekRef} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={peek.src} alt="" loading="lazy" />
        </div>
      ) : null}
    </div>
  )
}
