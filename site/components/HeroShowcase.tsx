"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
// import { AnimatePresence } from "motion/react" // Option 4 (rotating phrase swap)
import { GarnetLogo } from "@/components/GarnetLogo"
import { InstallCommand } from "@/components/InstallCommand"
import { Stagger, Item } from "@/components/Motion"
import { TextAnimations } from "@/components/ui/text-animations"
// import { TextHighlighter } from "@/components/ui/text-highlighter" // Options 1A & 1B
import { GITHUB } from "@/content/catalogue"

const HERO_SPRING = { type: "spring" as const, stiffness: 300, damping: 22 }
// const SWAP_SPRING = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.7 }
const SIDE_SHIFT = 9
// const HERO_PHRASES = ["nobody ships", "teams rebuild", "AI apps need", "users notice"] as const

function squirclePath(w: number, h: number) {
  if (w < 48 || h < 48) return undefined
  return `path("M ${w - 24} 0 c 7.4551 0 11.1826 0 14.1229 1.2179 a 16 16 0 0 1 8.6591 8.6591 c 1.2179 2.9403 1.2179 6.6679 1.2179 14.1229 L ${w} ${h - 24} c 0 7.4551 0 11.1826 -1.2179 14.1229 a 16 16 0 0 1 -8.6591 8.6591 c -2.9403 1.2179 -6.6679 1.2179 -14.1229 1.2179 L 24 ${h} c -7.4551 0 -11.1826 0 -14.1229 -1.2179 a 16 16 0 0 1 -8.6591 -8.6591 c -1.2179 -2.9403 -1.2179 -6.6679 -1.2179 -14.1229 L 0 24 c 0 -7.4551 0 -11.1826 1.2179 -14.1229 a 16 16 0 0 1 8.6591 -8.6591 c 2.9403 -1.2179 6.6679 -1.2179 14.1229 -1.2179 Z")`
}

export function HeroShowcase() {
  const reduce = useReducedMotion()
  const btnRef = React.useRef<HTMLDivElement>(null)
  const [box, setBox] = React.useState<{ w: number; h: number } | null>(null)
  const [hovered, setHovered] = React.useState<"pill" | "cta" | null>(null)

  /* Option 4: Rotating phrase state (commented to test Option 1A)
  const [phraseIdx, setPhraseIdx] = React.useState(0)
  const phraseMeasureRef = React.useRef<HTMLSpanElement>(null)
  const [phraseWidth, setPhraseWidth] = React.useState<number | "auto">("auto")

  React.useEffect(() => {
    if (reduce) return
    const id = window.setInterval(() => {
      if (document.hidden) return
      setPhraseIdx((i) => (i + 1) % HERO_PHRASES.length)
    }, 2800)
    return () => window.clearInterval(id)
  }, [reduce])

  React.useLayoutEffect(() => {
    const el = phraseMeasureRef.current
    if (!el) return
    const measure = () => setPhraseWidth(Math.ceil(el.getBoundingClientRect().width))
    measure()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [phraseIdx])
  */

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
  const shift = (px: number) => (reduce ? 0 : px)

  return (
    <section className="hero">
      <GarnetLogo className="hero__mark-bg" variant="mono" size={860} aria-hidden />
      <Stagger className="hero__in" delay={0.04} gap={0.085}>
        {/* Option 5: Tactile squircle pill callout demonstrating Garnet surface craft */}
        <Item>
          <h1>
            <span className="hero__lead-line">The interface details</span>{" "}
            <span className="hero__split-tail">
              <span className="hero__pill-callout">nobody ships</span>.
            </span>
          </h1>
        </Item>

        {/* Option 3: Metallic accent shimmer across "nobody ships"
        <Item>
          <h1>
            <span className="hero__lead-line">The interface details</span>{" "}
            <span className="hero__split-tail">
              <TextAnimations
                text="nobody ships"
                variant="shimmer"
                duration={0.95}
                className="hero__shimmer"
              />
              .
            </span>
          </h1>
        </Item>
        */}

        {/* Option 2: Clean editorial word-by-word blur-rise with accent emphasis
        <h1>
          <span className="hero__lead-line">
            <TextAnimations text="The interface details" variant="split" className="hero__split" />
          </span>{" "}
          <span className="hero__split-tail">
            <em>
              <TextAnimations
                text="nobody ships"
                variant="split"
                delay={0.24}
                className="hero__split"
              />
            </em>
            <motion.span
              initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(7px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 22, delay: 0.36 }
              }
            >
              .
            </motion.span>
          </span>
        </h1>
        */}

        {/* Options 1B, 1A & 4 (commented for comparison)
        <Item>
          <h1>
            <span className="hero__lead-line">The interface details</span>{" "}
            Option 1B: Soft marker band sweep behind crisp foreground text
            <TextHighlighter variant="marker" delay={0.36} className="hero__hl hero__hl--marker">
              nobody ships
            </TextHighlighter>
            .

            Option 1A: White text with descender-safe accent underline
            <TextHighlighter variant="underline" delay={0.36} className="hero__hl">
              nobody ships
            </TextHighlighter>
            .

            Option 4: Rotating phrase blur-swap
            <span className="hero__swap-wrap">
              <motion.span
                className="hero__swap"
                animate={reduce || phraseWidth === "auto" ? undefined : { width: phraseWidth }}
                transition={reduce ? { duration: 0 } : SWAP_SPRING}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.em
                    key={HERO_PHRASES[phraseIdx]}
                    initial={reduce ? false : { y: 10, opacity: 0, filter: "blur(6px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={reduce ? { opacity: 0 } : { y: -10, opacity: 0, filter: "blur(6px)" }}
                    transition={reduce ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {HERO_PHRASES[phraseIdx]}
                  </motion.em>
                </AnimatePresence>
                <span ref={phraseMeasureRef} className="hero__swap-ghost" aria-hidden="true">
                  {HERO_PHRASES[phraseIdx]}
                </span>
              </motion.span>
              .
            </span>
          </h1>
        </Item>
        */}

        <Item>
          <p className="hero__lede">
            From OTP inputs, toasts, and tooltips to AI tool calls and agent timelines — tactile
            React + Motion components you own in one file.
          </p>
        </Item>

        <Item>
          <div className="hero__cta">
            <motion.div
              initial={false}
              animate={{
                x: hovered === "cta" ? shift(-SIDE_SHIFT) : 0,
                scaleX: hovered === "pill" && !reduce ? 1.02 : 1,
              }}
              transition={reduce ? { duration: 0 } : HERO_SPRING}
              onHoverStart={() => setHovered("pill")}
              onHoverEnd={() => setHovered((h) => (h === "pill" ? null : h))}
              style={{ maxWidth: "100%", minWidth: 0 }}
            >
              <InstallCommand
                command={`npx shadcn@latest add ${GITHUB}/tool-call`}
                variant="hero"
              />
            </motion.div>

            <motion.div
              ref={btnRef}
              className="hero__start-wrap"
              initial={false}
              animate={{ x: hovered === "pill" ? shift(SIDE_SHIFT) : 0 }}
              transition={reduce ? { duration: 0 } : HERO_SPRING}
              onHoverStart={() => setHovered("cta")}
              onHoverEnd={() => setHovered((h) => (h === "cta" ? null : h))}
              whileTap={reduce ? undefined : "tap"}
            >
              <motion.span
                aria-hidden="true"
                className="hero__start-bg"
                style={clipPath ? { clipPath } : undefined}
                animate={{
                  scaleX: hovered === "cta" && !reduce ? 1.075 : 1,
                }}
                variants={{ tap: { scaleX: 1.03, scaleY: 0.96 } }}
                transition={reduce ? { duration: 0 } : HERO_SPRING}
              />
              <Link className="hero__start" href="/components">
                <span>Get Started</span>
                <motion.svg
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  animate={{ x: hovered === "cta" && !reduce ? 3 : 0 }}
                  transition={reduce ? { duration: 0 } : HERO_SPRING}
                >
                  <path d="M3.5 8h9M8.5 4l4 4-4 4" />
                </motion.svg>
              </Link>
            </motion.div>
          </div>
        </Item>
      </Stagger>
    </section>
  )
}
