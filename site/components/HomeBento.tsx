"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { DemoSlot } from "@/components/DemoSlot"
import { TestimonialWallVerticalHomeDemo } from "@/content/demos"
import { GarnetLogo } from "@/components/GarnetLogo"
import { ENTRIES } from "@/content/catalogue"

/** 5 featured demos + 1 CTA tile forming a closed 3x3 bento grid. */
const FEATURE_SLUG = "testimonial-wall"
const ORDER = ["testimonial-wall", "dock", "otp-input", "border-beam", "marquee"]
const STATIC_ON_HOVER = new Set(["testimonial-wall", "dock", "border-beam", "marquee"])
const BENTO_SPRING = { type: "spring" as const, stiffness: 300, damping: 24 }

export function HomeBento() {
  const reduce = useReducedMotion()
  const entries = ORDER.map((s) => ENTRIES.find((e) => e.slug === s)!).filter(Boolean)
  const [replayCount, setReplayCount] = React.useState<Record<string, number>>({})
  const lastHoverRef = React.useRef<Record<string, number>>({})

  const replayCard = (slug: string) => {
    if (STATIC_ON_HOVER.has(slug)) return
    const now = Date.now()
    if (now - (lastHoverRef.current[slug] ?? 0) < 400) return
    lastHoverRef.current[slug] = now
    setReplayCount((prev) => ({ ...prev, [slug]: (prev[slug] ?? 0) + 1 }))
  }

  return (
    <div className="bento">
      {entries.map((e, i) => (
        <motion.div
          key={e.slug}
          initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(4px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.08 }}
          transition={
            reduce ? { duration: 0 } : { ...BENTO_SPRING, delay: Math.min(i * 0.055, 0.22) }
          }
          className={`bento__card${e.slug === FEATURE_SLUG ? " bento__card--feature" : ""}`}
          onMouseEnter={() => replayCard(e.slug)}
        >
          <div className="bento__stage dark">
            <div className="bento__fit">
              {e.slug === "testimonial-wall" ? (
                <TestimonialWallVerticalHomeDemo />
              ) : (
                <DemoSlot key={`${e.slug}-${replayCount[e.slug] ?? 0}`} slug={e.slug} />
              )}
            </div>
          </div>
          <Link href={`/components/${e.slug}`} className="bento__meta">
            <h3>{e.slug === "testimonial-wall" ? "Vertical Testimonial" : e.title}</h3>
            <span className="bento__arrow" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
              </svg>
            </span>
          </Link>
        </motion.div>
      ))}

      <Link href="/components" className="bento__cta">
        <span className="bento__cta-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>
        <GarnetLogo className="bento__cta-mark" variant="mono" size={250} aria-hidden />
        <strong className="bento__cta-title">
          View all
          <br />
          {ENTRIES.length} components
        </strong>
      </Link>
    </div>
  )
}
