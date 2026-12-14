"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { GarnetLogo } from "@/components/GarnetLogo"
import { InstallCommand } from "@/components/InstallCommand"
import { Stagger, Item } from "@/components/Motion"
import { GITHUB } from "@/content/catalogue"

function squirclePath(w: number, h: number) {
  if (w < 48 || h < 48) return undefined
  return `path("M ${w - 24} 0 c 7.4551 0 11.1826 0 14.1229 1.2179 a 16 16 0 0 1 8.6591 8.6591 c 1.2179 2.9403 1.2179 6.6679 1.2179 14.1229 L ${w} ${h - 24} c 0 7.4551 0 11.1826 -1.2179 14.1229 a 16 16 0 0 1 -8.6591 8.6591 c -2.9403 1.2179 -6.6679 1.2179 -14.1229 1.2179 L 24 ${h} c -7.4551 0 -11.1826 0 -14.1229 -1.2179 a 16 16 0 0 1 -8.6591 -8.6591 c -1.2179 -2.9403 -1.2179 -6.6679 -1.2179 -14.1229 L 0 24 c 0 -7.4551 0 -11.1826 1.2179 -14.1229 a 16 16 0 0 1 8.6591 -8.6591 c 2.9403 -1.2179 6.6679 -1.2179 14.1229 -1.2179 Z")`
}

export function HeroShowcase() {
  const reduce = useReducedMotion()
  const btnRef = React.useRef<HTMLDivElement>(null)
  const [box, setBox] = React.useState<{ w: number; h: number } | null>(null)

  React.useLayoutEffect(() => {
    const el = btnRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      setBox({ w: Math.round(r.width), h: Math.round(r.height) })
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const clipPath = box ? squirclePath(box.w, box.h) : undefined

  return (
    <section className="hero">
      <GarnetLogo className="hero__mark-bg" variant="mono" size={860} aria-hidden />
      <Stagger className="hero__in" delay={0.05} gap={0.06}>
        <Item>
          <h1>
            The interface details <em>nobody ships</em>.
          </h1>
        </Item>

        <Item>
          <p className="hero__lede">
            From OTP inputs, toasts, and tooltips to AI tool calls and agent timelines — tactile
            React + Motion components you own in one file.
          </p>
        </Item>

        <Item>
          <div className="hero__cta">
            <InstallCommand
              command={`npx shadcn@latest add ${GITHUB}/tool-call`}
              variant="hero"
            />
            <motion.div
              ref={btnRef}
              className="hero__start-wrap"
              whileTap={reduce ? undefined : "tap"}
            >
              <motion.span
                aria-hidden="true"
                className="hero__start-bg"
                style={clipPath ? { clipPath } : undefined}
                variants={{ tap: { scaleX: 1.08 } }}
                transition={
                  reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 24 }
                }
              />
              <Link className="hero__start" href="/components">
                <span>Get Started</span>
                <svg
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3.5 8h9M8.5 4l4 4-4 4" />
                </svg>
              </Link>
            </motion.div>
          </div>
        </Item>
      </Stagger>
    </section>
  )
}
