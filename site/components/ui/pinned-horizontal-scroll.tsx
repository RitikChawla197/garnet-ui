"use client"

import * as React from "react"
import "./pinned-horizontal-scroll.css"
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"

export interface HorizontalPanelItem {
  id: string
  step?: string
  title: string
  subtitle?: string
  badge?: string
}

export interface PinnedHorizontalScrollProps {
  items: HorizontalPanelItem[]
  /** Optional scroll container height (e.g. 224). Omit for page-level sticky scroll. */
  height?: number
  /** Show top progress bar and panel index counter. Defaults to true. */
  showProgress?: boolean
  className?: string
}

const TRACK_SPRING = { stiffness: 320, damping: 34, mass: 0.5 } as const

/**
 * Pinned Horizontal Scroll — Pins a viewport stage while vertical scroll
 * scrubs panels sideways, releasing smoothly back to vertical flow at the end.
 */
export function PinnedHorizontalScroll({
  items,
  height,
  showProgress = true,
  className = "",
}: PinnedHorizontalScrollProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollerRef = React.useRef<HTMLDivElement | null>(null)
  const runwayRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const trackRef = React.useRef<HTMLDivElement | null>(null)

  const maxShiftMV = useMotionValue(0)
  const [runwayHeight, setRunwayHeight] = React.useState(560)
  const [activeIndex, setActiveIndex] = React.useState(0)

  React.useEffect(() => {
    const stage = stageRef.current
    const track = trackRef.current
    if (!stage || !track) return

    const measure = () => {
      const shift = Math.max(0, track.scrollWidth - stage.clientWidth)
      maxShiftMV.set(shift)
      const base = height ?? 320
      setRunwayHeight(Math.max(base + 220, base + shift * 1.15))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    ro.observe(track)
    return () => ro.disconnect()
  }, [items.length, height, maxShiftMV])

  const { scrollYProgress } = useScroll(
    height !== undefined
      ? { container: scrollerRef }
      : { target: runwayRef, offset: ["start start", "end end"] },
  )

  const smoothProgress = useSpring(scrollYProgress, TRACK_SPRING)
  const x = useTransform(
    [smoothProgress, maxShiftMV],
    ([progress, shift]: number[]) => -progress * shift,
  )

  React.useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      if (items.length <= 1) {
        setActiveIndex(0)
        return
      }
      const next = Math.min(items.length - 1, Math.max(0, Math.round(v * (items.length - 1))))
      setActiveIndex(next)
    })
  }, [scrollYProgress, items.length])

  const jumpTo = (index: number) => {
    const ratio = items.length > 1 ? index / (items.length - 1) : 0
    if (height !== undefined && scrollerRef.current) {
      const el = scrollerRef.current
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight)
      el.scrollTo({ top: maxScroll * ratio, behavior: reduced ? "auto" : "smooth" })
      return
    }
    if (runwayRef.current) {
      const top = runwayRef.current.offsetTop
      const travel = Math.max(0, runwayRef.current.offsetHeight - window.innerHeight)
      window.scrollTo({ top: top + travel * ratio, behavior: reduced ? "auto" : "smooth" })
    }
  }

  const inner = (
    <div
      ref={runwayRef}
      className="rg-phs__runway"
      style={reduced ? undefined : { height: runwayHeight }}
    >
      <div className="rg-phs__sticky" style={height !== undefined ? { height } : undefined}>
        {showProgress ? (
          <div className="rg-phs__top">
            <span className="rg-phs__counter">
              {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
            <div className="rg-phs__rail" aria-hidden="true">
              <motion.span
                className="rg-phs__rail-fill"
                style={reduced ? undefined : { scaleX: smoothProgress }}
              />
            </div>
            <div className="rg-phs__dots" role="tablist" aria-label="Jump to panel">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Jump to ${item.title}`}
                  className="rg-phs__dot"
                  data-active={idx === activeIndex ? "on" : undefined}
                  onClick={() => jumpTo(idx)}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div
          ref={stageRef}
          className="rg-phs__stage"
          data-reduced={reduced ? "on" : undefined}
        >
          <motion.div
            ref={trackRef}
            className="rg-phs__track"
            style={reduced ? undefined : { x }}
          >
            {items.map((item, idx) => (
              <article
                key={item.id}
                className="rg-phs__panel"
                data-active={idx === activeIndex ? "on" : undefined}
              >
                <div className="rg-phs__panel-head">
                  <span className="rg-phs__step">
                    {item.step ?? `0${idx + 1}`}
                  </span>
                  {item.badge ? <span className="rg-phs__badge">{item.badge}</span> : null}
                </div>
                <h3 className="rg-phs__panel-title">{item.title}</h3>
                {item.subtitle ? <p className="rg-phs__panel-sub">{item.subtitle}</p> : null}
              </article>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )

  return (
    <div className={`rg-phs ${className}`} data-page={height === undefined ? "on" : undefined}>
      {height !== undefined ? (
        <div
          ref={scrollerRef}
          className="rg-phs__scroller"
          style={{ height }}
          tabIndex={0}
          aria-label="Scroll vertically to scrub panels horizontally"
        >
          {inner}
        </div>
      ) : (
        inner
      )}
    </div>
  )
}

export default PinnedHorizontalScroll
