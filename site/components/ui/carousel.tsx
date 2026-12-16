"use client"

import * as React from "react"
import "./carousel.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface CarouselSlide {
  id: string
  tag?: string
  title: string
  caption: string
  metric?: string
}

export interface CarouselProps {
  slides: CarouselSlide[]
  autoplay?: boolean
  intervalMs?: number
  loop?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const SLIDE_SPRING = { type: "spring" as const, duration: 0.38, bounce: 0.12 }
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }

export function Carousel({
  slides,
  autoplay = true,
  intervalMs = 3400,
  loop = true,
  className = "",
}: CarouselProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [idx, setIdx] = React.useState(0)
  const [dir, setDir] = React.useState(1)
  const [playing, setPlaying] = React.useState(autoplay && !reduce)
  const [hovered, setHovered] = React.useState(false)

  const goTo = React.useCallback(
    (next: number, direction: number) => {
      if (slides.length === 0) return
      let resolved = next
      if (loop) {
        resolved = (next + slides.length) % slides.length
      } else {
        resolved = Math.max(0, Math.min(slides.length - 1, next))
      }
      setDir(direction)
      setIdx(resolved)
    },
    [slides.length, loop],
  )

  React.useEffect(() => {
    if (!playing || hovered || reduce || slides.length <= 1) return
    const t = window.setInterval(() => goTo(idx + 1, 1), intervalMs)
    return () => window.clearInterval(t)
  }, [playing, hovered, reduce, slides.length, idx, intervalMs, goTo])

  const slide = slides[idx]
  if (!slide) return null

  return (
    <div
      className={`rg-car ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="rg-car__viewport">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={slide.id}
            custom={dir}
            drag={reduce ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onDragEnd={(_, info) => {
              if (info.offset.x < -36) goTo(idx + 1, 1)
              else if (info.offset.x > 36) goTo(idx - 1, -1)
            }}
            className="rg-car__slide"
            initial={
              reduce
                ? false
                : { opacity: 0, x: dir > 0 ? 32 : -32, filter: "blur(3px)" }
            }
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, x: dir > 0 ? -32 : 32, filter: "blur(3px)" }
            }
            transition={reduce ? INSTANT : SLIDE_SPRING}
          >
            <div className="rg-car__shead">
              {slide.tag && <span className="rg-car__tag">{slide.tag}</span>}
              {slide.metric && <span className="rg-car__metric">{slide.metric}</span>}
            </div>
            <h4 className="rg-car__title">{slide.title}</h4>
            <p className="rg-car__cap">{slide.caption}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="rg-car__foot">
        <div className="rg-car__dots" role="tablist" aria-label="Carousel slides">
          {slides.map((s, i) => {
            const active = i === idx
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Slide ${i + 1}`}
                className="rg-car__dot"
                data-active={active ? "on" : undefined}
                onClick={() => goTo(i, i > idx ? 1 : -1)}
              >
                {active && (
                  <motion.span
                    layoutId={`rg-car-dot-${scopeId}`}
                    className="rg-car__dot-fill"
                    transition={reduce ? INSTANT : TRACK}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="rg-car__nav">
          <button
            type="button"
            className="rg-car__nbtn"
            aria-label={playing ? "Pause autoplay" : "Play autoplay"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? "❚❚" : "▶"}
          </button>
          <button
            type="button"
            className="rg-car__nbtn"
            aria-label="Previous slide"
            onClick={() => goTo(idx - 1, -1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="rg-car__nbtn"
            aria-label="Next slide"
            onClick={() => goTo(idx + 1, 1)}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  )
}
