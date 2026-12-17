"use client"

import * as React from "react"
import "./scroll-docking-header.css"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react"

export interface DockingSection {
  id: string
  title: string
  subtitle?: string
  metric?: string
}

export interface ScrollDockingHeaderProps {
  /** Brand label shown on the left side of the masthead. */
  brand?: string
  /** Compact status/version tag revealed beside the active section when docked. */
  dockBadge?: string
  /** Right-side minimal action label. */
  ctaLabel?: string
  /** Optional handler when the right-side action is clicked. */
  onCtaClick?: () => void
  /** Scroll offset in pixels before the header docks its center capsule. Defaults to 48. */
  threshold?: number
  /** Fixed preview frame height in pixels. Omit to bind to containerRef or window scroll. */
  height?: number
  /** Optional external scroll container ref when `height` is omitted. */
  containerRef?: React.RefObject<HTMLElement | null>
  /** Minimal hero eyebrow above the fold. */
  heroEyebrow?: string
  /** Minimal hero headline above the fold. */
  heroTitle?: string
  /** Minimal scroll cue below hero headline. */
  heroSubtitle?: string
  /** Minimal typographic sections tracked by the docked header. */
  sections?: DockingSection[]
  children?: React.ReactNode
  className?: string
}

const INSTANT = { duration: 0 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const
const PROGRESS_SPRING = { stiffness: 300, damping: 32, mass: 0.35 } as const

/**
 * Scroll-Docking Header — Minimal bare-typographic sticky masthead that stays quiet
 * above the fold and docks a compact active-section capsule once scrolled.
 */
export function ScrollDockingHeader({
  brand = "Garnet Edge",
  dockBadge = "v3.2",
  ctaLabel = "Deploy",
  onCtaClick,
  threshold = 48,
  height,
  containerRef,
  heroEyebrow = "Platform",
  heroTitle = "Edge runtime",
  heroSubtitle = "Scroll down to dock",
  sections = [],
  children,
  className = "",
}: ScrollDockingHeaderProps) {
  const reduced = Boolean(useReducedMotion())
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const sectionRefs = React.useRef<(HTMLElement | null)[]>([])

  const [docked, setDocked] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [ctaDone, setCtaDone] = React.useState(false)

  const isInternalScroll = height !== undefined

  const { scrollYProgress } = useScroll(
    isInternalScroll
      ? { container: viewportRef }
      : containerRef
        ? { container: containerRef }
        : undefined,
  )
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING)

  const syncScroll = React.useCallback(() => {
    const scroller = isInternalScroll
      ? viewportRef.current
      : containerRef?.current
    const scrollTop = scroller ? scroller.scrollTop : window.scrollY
    const undockThreshold = Math.max(8, threshold - 16)
    setDocked((prev) =>
      prev ? scrollTop > undockThreshold : scrollTop >= threshold,
    )

    if (sections.length) {
      const originTop = scroller ? scroller.getBoundingClientRect().top : 0
      const vh = scroller ? scroller.clientHeight : window.innerHeight
      const sh = scroller ? scroller.scrollHeight : document.documentElement.scrollHeight
      const remaining = Math.max(0, sh - vh - scrollTop)
      const baseFocal = Math.min(82, vh * 0.28)
      const bottomSweep = remaining < 72 ? ((72 - remaining) / 72) * (vh * 0.52) : 0
      const anchor = originTop + baseFocal + bottomSweep
      let current = 0
      for (let i = 0; i < sections.length; i += 1) {
        const el = sectionRefs.current[i]
        if (!el) continue
        if (el.getBoundingClientRect().top <= anchor) current = i
      }
      setActiveIndex(current)
    }
  }, [containerRef, isInternalScroll, sections.length, threshold])

  React.useEffect(() => {
    syncScroll()
    const target: HTMLElement | Window =
      (isInternalScroll ? viewportRef.current : containerRef?.current) ?? window
    target.addEventListener("scroll", syncScroll, { passive: true })
    window.addEventListener("resize", syncScroll, { passive: true })
    return () => {
      target.removeEventListener("scroll", syncScroll)
      window.removeEventListener("resize", syncScroll)
    }
  }, [containerRef, isInternalScroll, syncScroll])

  const scrollToTop = () => {
    const scroller = isInternalScroll
      ? viewportRef.current
      : containerRef?.current
    ;(scroller ?? window).scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    })
  }

  const scrollToSection = (idx: number) => {
    const el = sectionRefs.current[idx]
    if (!el) return
    const scroller = isInternalScroll
      ? viewportRef.current
      : containerRef?.current
    const top = scroller
      ? el.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop
      : el.getBoundingClientRect().top + window.scrollY
    const targetTop =
      idx === 0
        ? Math.max(threshold + 18, top - 52)
        : Math.max(0, top - 52)
    ;(scroller ?? window).scrollTo({
      top: targetTop,
      behavior: reduced ? "auto" : "smooth",
    })
  }

  const handleCta = () => {
    onCtaClick?.()
    setCtaDone(true)
    window.setTimeout(() => setCtaDone(false), 1100)
  }

  const activeTitle = sections[activeIndex]?.title ?? dockBadge

  const masthead = (
    <header className="rg-sdh__bar" data-docked={docked ? "on" : undefined}>
      <button type="button" className="rg-sdh__brand" onClick={scrollToTop}>
        <span className="rg-sdh__gem" aria-hidden="true" />
        <span className="rg-sdh__brand-name">{brand}</span>
      </button>

      <div className="rg-sdh__center">
        <motion.button
          type="button"
          className="rg-sdh__dock-pill"
          onClick={scrollToTop}
          tabIndex={docked ? 0 : -1}
          aria-hidden={!docked}
          aria-label="Scroll back to top"
          initial={false}
          animate={{
            opacity: docked ? 1 : 0,
            scale: docked ? 1 : 0.94,
            y: docked ? 0 : -3,
          }}
          whileTap={reduced || !docked ? undefined : { scale: 0.96 }}
          transition={
            reduced
              ? INSTANT
              : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ pointerEvents: docked ? "auto" : "none" }}
        >
          <span className="rg-sdh__live-dot" aria-hidden="true" />
          <span className="rg-sdh__dock-slot">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeTitle}
                className="rg-sdh__dock-label"
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={
                  reduced
                    ? INSTANT
                    : { duration: 0.14, ease: [0.22, 1, 0.36, 1] }
                }
              >
                {activeTitle}
              </motion.span>
            </AnimatePresence>
          </span>
          {dockBadge ? (
            <span className="rg-sdh__dock-badge">{dockBadge}</span>
          ) : null}
        </motion.button>
      </div>

      <motion.button
        type="button"
        className="rg-sdh__cta"
        data-done={ctaDone ? "on" : undefined}
        whileTap={reduced ? undefined : { scale: 0.95 }}
        transition={PRESS_SPRING}
        onClick={handleCta}
      >
        {ctaDone ? "Ready" : ctaLabel}
      </motion.button>

      <motion.span
        className="rg-sdh__progress"
        style={reduced ? undefined : { scaleX: smoothProgress }}
        data-docked={docked ? "on" : undefined}
        aria-hidden="true"
      />
    </header>
  )

  if (!isInternalScroll && !sections.length) {
    return (
      <div className={`rg-sdh rg-sdh--standalone ${className}`.trim()}>
        {masthead}
        {children}
      </div>
    )
  }

  return (
    <div
      className={`rg-sdh ${className}`.trim()}
      data-docked={docked ? "on" : undefined}
    >
      <div
        ref={viewportRef}
        className="rg-sdh__viewport"
        style={height !== undefined ? { height } : undefined}
        tabIndex={0}
        aria-label="Scroll-docking header preview"
      >
        {masthead}

        {/* Minimal bare-typographic hero above the fold */}
        <section className="rg-sdh__hero">
          <span className="rg-sdh__eyebrow">{heroEyebrow}</span>
          <h3 className="rg-sdh__hero-title">{heroTitle}</h3>
          <button
            type="button"
            className="rg-sdh__cue"
            onClick={() => scrollToSection(0)}
          >
            <span>{heroSubtitle}</span>
            <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 2.5v7M3.5 7L6 9.5 8.5 7" />
            </svg>
          </button>
        </section>

        {/* Minimal bare typographic sections */}
        {sections.length ? (
          <div className="rg-sdh__sections">
            {sections.map((sec, idx) => {
              const isActive = docked && idx === activeIndex
              return (
                <button
                  key={sec.id}
                  ref={(el) => {
                    sectionRefs.current[idx] = el
                  }}
                  type="button"
                  id={sec.id}
                  className="rg-sdh__row"
                  data-active={isActive ? "on" : undefined}
                  onClick={() => scrollToSection(idx)}
                >
                  <div className="rg-sdh__row-top">
                    <span className="rg-sdh__row-idx">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="rg-sdh__row-title">{sec.title}</span>
                    {sec.metric ? (
                      <span className="rg-sdh__row-metric">{sec.metric}</span>
                    ) : null}
                  </div>
                  {sec.subtitle ? (
                    <span className="rg-sdh__row-sub">{sec.subtitle}</span>
                  ) : null}
                </button>
              )
            })}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

export default ScrollDockingHeader
