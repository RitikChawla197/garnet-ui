"use client"

import * as React from "react"
import Link from "next/link"
import { GarnetLogo } from "@/components/GarnetLogo"
import { ENTRIES, GITHUB } from "@/content/catalogue"

const CMD = `npx shadcn@latest add ${GITHUB}/tool-call`

export function GarnetHero() {
  const [copied, setCopied] = React.useState(false)
  const shineRef = React.useRef<HTMLElement>(null)
  const frame = React.useRef(0)

  /* Move the specular highlight to the pointer. Written straight to the
     element's style via rAF — this fires on every mousemove, so it must not
     go through React state. */
  const track = (e: React.MouseEvent<HTMLElement>) => {
    const el = shineRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    if (frame.current) return
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0
      el.style.setProperty("--gx-mx", `${x}%`)
      el.style.setProperty("--gx-my", `${y}%`)
    })
  }

  const lift = () => {
    const el = shineRef.current
    if (el) el.style.setProperty("--gx-shine", "0.85")
  }
  const drop = () => {
    const el = shineRef.current
    if (el) el.style.setProperty("--gx-shine", "0")
  }

  React.useEffect(() => () => {
    if (frame.current) window.cancelAnimationFrame(frame.current)
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CMD)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable — the command is selectable either way */
    }
  }

  return (
    <section className="gx-hero">
      <div className="gx-wrap">
        <span className="gx-hero__tag gx-cut gx-cut--sm">
          <i aria-hidden="true" />
          <span className="gx-label">{ENTRIES.length} components · open registry</span>
        </span>

        <h1 className="gx-hero__title">
          The interface details{" "}
          <b
            ref={shineRef}
            onMouseMove={track}
            onMouseEnter={lift}
            onMouseLeave={drop}
          >
            nobody ships
          </b>
        </h1>

        <p className="gx-hero__lede">
          OTP inputs, toasts and tooltips through to AI tool calls, reasoning streams
          and agent timelines. One file each, copied into your project with the shadcn
          CLI — not a dependency you have to keep.
        </p>

        <div className="gx-hero__row">
          <span className="gx-cmd gx-cut gx-cut--sm">
            <code>{CMD}</code>
            <button
              type="button"
              className="gx-cmd__copy"
              onClick={copy}
              aria-label={copied ? "Copied" : "Copy install command"}
            >
              {copied ? (
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 8.5 3.2 3.2L13 5" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <rect x="5.4" y="5.4" width="8.2" height="8.2" rx="1.4" />
                  <path d="M10.6 5.4V3.6a1.8 1.8 0 0 0-1.8-1.8H3.6a1.8 1.8 0 0 0-1.8 1.8v5.2a1.8 1.8 0 0 0 1.8 1.8h1.8" />
                </svg>
              )}
            </button>
          </span>

          <Link href="/components" className="gx-btn gx-cut gx-cut--sm">
            Browse components
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8h9.5M9 4.5 12.5 8 9 11.5" />
            </svg>
          </Link>
        </div>

        <div className="gx-hero__stone" aria-hidden="true">
          <GarnetLogo size={132} shine="loop" shineInterval={4} />
        </div>
      </div>
    </section>
  )
}
